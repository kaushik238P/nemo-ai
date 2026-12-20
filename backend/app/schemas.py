from typing import Literal, Optional
from pydantic import BaseModel, Field

NemoState = Literal["idle", "thinking", "speaking", "happy", "concerned", "celebrating"]
ChatRole = Literal["user", "nemo"]


class HistoryMessage(BaseModel):
    role: ChatRole
    text: str = Field(..., min_length=1, max_length=2000)


class TransactionContext(BaseModel):
    title: str = Field(..., max_length=120)
    merchant: str = Field(default="", max_length=120)
    amount: float = Field(..., ge=0)
    type: Literal["income", "expense"]
    category: str = Field(..., max_length=60)
    date: str = Field(..., max_length=20)
    source: Literal["sample", "actual", "estimated"] = "sample"


class BudgetContext(BaseModel):
    category: str = Field(..., max_length=60)
    limit: float = Field(..., ge=0)
    spent: float = Field(..., ge=0)
    remaining: float


class GoalContext(BaseModel):
    title: str = Field(..., max_length=100)
    target_amount: float = Field(..., ge=0)
    saved_amount: float = Field(..., ge=0)
    monthly_contribution: float = Field(..., ge=0)
    target_date: str = Field(default="", max_length=40)


class FinancialSummaryContext(BaseModel):
    monthly_income: float
    total_expenses: float
    available_balance: float
    savings_allocated: float
    unallocated_amount: float
    overall_budget_limit: float
    budget_remaining: float
    savings_rate_percent: float
    health_score: int = Field(..., ge=0, le=100)


class FinancialContext(BaseModel):
    user_name: str = Field(default="Friend", max_length=80)
    currency: str = Field(default="INR", max_length=8)
    summary: FinancialSummaryContext
    budgets: list[BudgetContext] = Field(default_factory=list, max_length=30)
    goals: list[GoalContext] = Field(default_factory=list, max_length=30)
    recent_transactions: list[TransactionContext] = Field(default_factory=list, max_length=60)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    history: list[HistoryMessage] = Field(default_factory=list, max_length=24)
    financial_context: FinancialContext


class ProposedBudgetAction(BaseModel):
    type: Literal["update_budget"] = "update_budget"
    category: str
    current_limit: float
    new_limit: float
    reason: str = Field(default="", max_length=240)


class ChatResponse(BaseModel):
    reply: str
    nemo_state: NemoState = "speaking"
    source_note: str = "Powered by Gemini AI"
    proposed_action: Optional[ProposedBudgetAction] = None
