from sqlalchemy import (
    Column, Integer, String, Numeric, Date, Boolean,
    DateTime, ForeignKey, Text, CheckConstraint, Enum
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class BillingCycle(str, enum.Enum):
    monthly = "monthly"
    yearly = "yearly"
    weekly = "weekly"
    quarterly = "quarterly"


class SubscriptionCategory(str, enum.Enum):
    Streaming = "Streaming"
    SaaS = "SaaS"
    Utilities = "Utilities"
    Productivity = "Productivity"
    CloudStorage = "Cloud Storage"
    Fitness = "Fitness"
    Music = "Music"
    Design = "Design"
    Development = "Development"
    Other = "Other"


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    cost = Column(Numeric(10, 2), nullable=False)
    billing_cycle = Column(
        Enum(BillingCycle, name="billing_cycle_enum", create_type=True),
        nullable=False,
        default=BillingCycle.monthly,
    )
    renewal_date = Column(Date, nullable=False, index=True)
    category = Column(
        Enum(SubscriptionCategory, name="subscription_category_enum", create_type=True),
        nullable=False,
        default=SubscriptionCategory.Other,
    )
    notes = Column(Text, nullable=True)
    logo = Column(String, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    usage_score = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        CheckConstraint("usage_score >= 0 AND usage_score <= 100", name="check_usage_score"),
    )

    user = relationship("User", back_populates="subscriptions")
    notifications = relationship("Notification", back_populates="subscription", cascade="all, delete-orphan")
