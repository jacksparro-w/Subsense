from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
from datetime import date
import json
import httpx
from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User
from app.models.subscription import Subscription
from app.models.other import AIInsight
from app.schemas.schemas import AIInsightOut, ChatRequest

router = APIRouter(prefix="/api/ai", tags=["ai"])


def _monthly_cost(cost: float, cycle: str) -> float:
    if cycle == "yearly":
        return cost / 12
    if cycle == "quarterly":
        return cost / 3
    if cycle == "weekly":
        return cost * 4.33
    return cost


async def _generate_gemini_response(messages: List[dict], api_key: str, model: str) -> str:
    url = f"https://gemini.googleapis.com/v1beta2/models/{model}:generateMessage"
    prompt_messages = []
    for m in messages:
        role = m.get("role", "user")
        author = "system" if role == "system" else "assistant" if role == "assistant" else "user"
        prompt_messages.append({
            "author": author,
            "content": [{"type": "text", "text": m.get("content", "")}],
        })

    payload = {
        "prompt": {"messages": prompt_messages},
        "temperature": 0.6,
        "maxOutputTokens": 512,
    }

    async with httpx.AsyncClient(timeout=40.0) as client:
        response = await client.post(url, params={"key": api_key}, json=payload)
        response.raise_for_status()
        data = response.json()

    text_parts = []
    for candidate in data.get("candidates", []):
        for item in candidate.get("content", []):
            if item.get("type") == "text":
                text_parts.append(item.get("text", ""))

    if not text_parts:
        raise ValueError("No text returned from Gemini chat response")

    return "".join(text_parts)


@router.get("/insights", response_model=List[AIInsightOut])
def get_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    subs = db.query(Subscription).filter(Subscription.user_id == current_user.id).all()

    if not subs:
        return []

    # Clear old insights
    db.query(AIInsight).filter(AIInsight.user_id == current_user.id).delete()

    insights = []
    active_subs = [s for s in subs if s.is_active]
    total_monthly = sum(_monthly_cost(float(s.cost), s.billing_cycle.value) for s in active_subs)

    # Summary
    insights.append(AIInsight(
        user_id=current_user.id,
        type="info",
        title="Monthly Spending Summary",
        description=f"You're spending ${total_monthly:.2f}/month across {len(active_subs)} active subscriptions.",
    ))

    # Low usage
    for sub in active_subs:
        if sub.usage_score is not None and sub.usage_score < 30:
            mc = _monthly_cost(float(sub.cost), sub.billing_cycle.value)
            insights.append(AIInsight(
                user_id=current_user.id,
                type="saving",
                title=f"Low usage: {sub.name}",
                description=f"You haven't used {sub.name} much. Consider canceling to save ${mc:.2f}/month.",
                potential_saving=mc,
            ))

    # Annual billing suggestion
    monthly_subs = [s for s in active_subs if s.billing_cycle.value == "monthly" and float(s.cost) > 8]
    if monthly_subs:
        saving = sum(float(s.cost) * 0.2 for s in monthly_subs)
        insights.append(AIInsight(
            user_id=current_user.id,
            type="saving",
            title="Switch to annual billing",
            description=f"{len(monthly_subs)} subscriptions could save ~20% by switching to annual plans.",
            potential_saving=saving,
        ))

    # Upcoming renewals
    today = date.today()
    upcoming = [
        s for s in active_subs
        if s.renewal_date and 0 <= (s.renewal_date - today).days <= 3
    ]
    if upcoming:
        total_renewal = sum(float(s.cost) for s in upcoming)
        insights.append(AIInsight(
            user_id=current_user.id,
            type="warning",
            title=f"{len(upcoming)} renewals in 3 days",
            description=f"{', '.join(s.name for s in upcoming)} renew soon, totaling ${total_renewal:.2f}.",
        ))

    # Top category
    categories: dict[str, float] = {}
    for s in active_subs:
        mc = _monthly_cost(float(s.cost), s.billing_cycle.value)
        categories[s.category.value] = categories.get(s.category.value, 0) + mc
    if categories:
        top_cat, top_amt = max(categories.items(), key=lambda x: x[1])
        insights.append(AIInsight(
            user_id=current_user.id,
            type="info",
            title="Top spending category",
            description=f"{top_cat} is your biggest category at ${top_amt:.2f}/month.",
        ))

    for ins in insights:
        db.add(ins)
    db.commit()
    for ins in insights:
        db.refresh(ins)

    return insights


@router.post("/chat")
async def chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not settings.GEMINI_API_KEY:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="AI not configured. Set GEMINI_API_KEY.")

    # Build subscription context
    subs = db.query(Subscription).filter(Subscription.user_id == current_user.id).all()
    active = [s for s in subs if s.is_active]
    total_monthly = sum(_monthly_cost(float(s.cost), s.billing_cycle.value) for s in active)

    sub_context = ""
    if subs:
        lines = "\n".join(
            f"  • {s.name}: ${s.cost}/{s.billing_cycle.value}, category: {s.category.value}, "
            f"active: {s.is_active}, usage: {s.usage_score or 'unknown'}, renews: {s.renewal_date}"
            for s in subs
        )
        sub_context = (
            f"\n\nUser's subscription data:\n"
            f"- Total monthly spend: ${total_monthly:.2f}\n"
            f"- Active subscriptions: {len(active)}\n"
            f"- Subscriptions:\n{lines}"
        )

    system_prompt = (
        "You are SubSense AI, a helpful subscription management assistant. "
        "Help users optimize spending, find savings, and make smart decisions.\n"
        "Format responses with markdown. Be concise and actionable."
        + sub_context
    )

    try:
        messages = [{"role": "system", "content": system_prompt}] + [
            {"role": m.role, "content": m.content} for m in payload.messages
        ]

        gemini_response = await _generate_gemini_response(
            messages,
            settings.GEMINI_API_KEY,
            settings.GEMINI_MODEL,
        )

        async def stream_generator():
            for i in range(0, len(gemini_response), 80):
                chunk = gemini_response[i:i + 80]
                data = json.dumps({"choices": [{"delta": {"content": chunk}}]})
                yield f"data: {data}\n\n"
            yield "data: [DONE]\n\n"

        return StreamingResponse(stream_generator(), media_type="text/event-stream")
    except Exception as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=str(e))
