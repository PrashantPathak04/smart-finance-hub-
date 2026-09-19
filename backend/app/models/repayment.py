from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, String
from datetime import datetime
from sqlalchemy.orm import relationship
from app.core.database import Base


class RepaymentSchedule(Base):
    __tablename__ = "repayments"
    id = Column(Integer, primary_key=True, index=True)
    loan_id = Column(Integer, ForeignKey("loans.id"), nullable=False)
    due_date = Column(DateTime, nullable=False)
    amount = Column(Float, nullable=False)
    paid = Column(Float, default=0.0)
    status = Column(String, default="Pending")

    loan = relationship("Loan", back_populates="repayments")
