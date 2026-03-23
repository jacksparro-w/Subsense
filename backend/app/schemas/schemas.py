from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List, Any
from datetime import datetime, date
from decimal import Decimal
from app.models.subscription import BillingCycle, SubscriptionCategory


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    display_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None


# ── User / Profile ────────────────────────────────────────────────────────────

class ProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None
    preferences: Optional[dict] = None


class UserOut(BaseModel):
    id: int
    email: str
    display_name: Optional[str]
    avatar_url: Optional[str]
    plan: str
    preferences: Optional[dict]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Subscription ──────────────────────────────────────────────────────────────

class SubscriptionCreate(BaseModel):
    name: str
    cost: Decimal
    billing_cycle: BillingCycle = BillingCycle.monthly
    renewal_date: date
    category: SubscriptionCategory = SubscriptionCategory.Other
    notes: Optional[str] = None
    logo: Optional[str] = None
    is_active: bool = True
    usage_score: Optional[int] = None

    @field_validator("usage_score")
    @classmethod
    def validate_usage_score(cls, v):
        if v is not None and not (0 <= v <= 100):
            raise ValueError("usage_score must be between 0 and 100")
        return v


class SubscriptionUpdate(BaseModel):
    name: Optional[str] = None
    cost: Optional[Decimal] = None
    billing_cycle: Optional[BillingCycle] = None
    renewal_date: Optional[date] = None
    category: Optional[SubscriptionCategory] = None
    notes: Optional[str] = None
    logo: Optional[str] = None
    is_active: Optional[bool] = None
    usage_score: Optional[int] = None


class SubscriptionOut(BaseModel):
    id: int
    name: str
    cost: Decimal
    billing_cycle: BillingCycle
    renewal_date: date
    category: SubscriptionCategory
    notes: Optional[str]
    logo: Optional[str]
    is_active: bool
    usage_score: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Notification ──────────────────────────────────────────────────────────────

class NotificationOut(BaseModel):
    id: int
    type: str
    title: str
    message: str
    is_read: bool
    subscription_id: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Audit Log ─────────────────────────────────────────────────────────────────

class AuditLogCreate(BaseModel):
    action: str
    entity_type: str
    entity_id: Optional[int] = None
    entity_name: Optional[str] = None
    details: Optional[dict] = {}


class AuditLogOut(BaseModel):
    id: int
    action: str
    entity_type: str
    entity_id: Optional[int]
    entity_name: Optional[str]
    details: Optional[dict]
    created_at: datetime

    class Config:
        from_attributes = True


# ── AI Insight ────────────────────────────────────────────────────────────────

class AIInsightOut(BaseModel):
    id: int
    type: str
    title: str
    description: str
    potential_saving: Optional[Decimal]

    class Config:
        from_attributes = True


# ── Chat ──────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
