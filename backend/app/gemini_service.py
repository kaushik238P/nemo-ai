import asyncio
import json
import logging
import math
from typing import Any, Optional

from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from .config import (
    ALLOWED_EXPENSE_CATEGORIES,
    MAX_BUDGET_LIMIT,
    MIN_BUDGET_LIMIT,
    settings,
)
from .schemas import (
    ChatRequest,
    ChatResponse,
    FinancialContext,
    ProposedBudgetAction,
)

logger = logging.getLogger("nemo.gemini")


class _GeminiProposedAction(BaseModel):
    type: str = Field(description="Must be 'update_budget' when proposing a budget change.")
    category: str = Field(
        description=(
            "Exact expense category name from: "
            + ", ".join(ALLOWED_EXPENSE_CATEGORIES)
        )
    )
    new_limit: float = Field(description="Positive monthly INR budget limit requested by user.")
    reason: str = Field(default="", description="Short explanation of the change.")


class _GeminiStructuredReply(BaseModel):
    reply: str = Field(description="Friendly, concise INR financial companion answer.")
    nemo_state: str = Field(
        description="One of: idle, thinking, speaking, happy, concerned, celebrating."
    )
    source_note: str = Field(
        description="Short note stating which user data the reply used (max 60 chars)."
    )
    proposed_action: Optional[_GeminiProposedAction] = Field(
        default=None,
        description=(
            "Only set when the user explicitly asks to set/change/update a category budget. "
            "Otherwise null."
        ),
    )


def _inr(value: float) -> str:
    sign = "-" if value < 0 else ""
    num = int(round(abs(value)))
    s = str(num)
    if len(s) <= 3:
        return f"{sign}₹{s}"
    last3 = s[-3:]
    rest = s[:-3]
    groups = []
    while len(rest) > 2:
        groups.append(rest[-2:])
        rest = rest[:-2]
    if rest:
        groups.append(rest)
    groups.reverse()
    return f"{sign}₹{','.join(groups)},{last3}"


def _build_system_instruction(ctx: FinancialContext) -> str:
    s = ctx.summary
    sorted_budgets = sorted(ctx.budgets, key=lambda b: b.spent, reverse=True)
    budget_lines = "\n".join(
        f"- {b.category}: spent {_inr(b.spent)} / limit {_inr(b.limit)} "
        f"(remaining {_inr(b.remaining)}{' — OVER BUDGET' if b.remaining < 0 else ''})"
        for b in sorted_budgets
    ) or "- No category budgets configured."

    goal_lines = "\n".join(
        f"- {g.title}: saved {_inr(g.saved_amount)} of {_inr(g.target_amount)} "
        f"(monthly contribution {_inr(g.monthly_contribution)}, target {g.target_date or 'not set'})"
        for g in ctx.goals
    ) or "- No savings goals configured."

    tx_lines = "\n".join(
        f"- {t.date} | {t.type.upper()} | {t.category} | {t.title} "
        f"({t.merchant or 'n/a'}) | {_inr(t.amount)} [{t.source}]"
        for t in ctx.recent_transactions[:25]
    ) or "- No transactions recorded."

    highest_cat = sorted_budgets[0].category if sorted_budgets else "None"
    highest_amt = _inr(sorted_budgets[0].spent) if sorted_budgets else "₹0"

    return f"""You are Nemo AI, a warm, concise, trustworthy personal financial companion for {ctx.user_name} in India.

STRICT GROUNDING RULES:
1. Rely ONLY on the verified pre-calculated numbers below. Do NOT invent transactions, balances, interest rates, or categories.
2. All totals below were calculated by the app — quote them accurately in Indian Rupees (₹).
3. If the user asks about information NOT present below (e.g., bank account number, credit score, investments, tax filings, previous months' exact transactions), clearly say that information isn't available yet in Nemo AI.
4. Keep replies concise, scannable, warm, and practical (2–5 sentences unless a short bullet list helps). Never pretend you already executed a financial change.
5. Distinguish sample/logged data from estimates when helpful.

VERIFIED PRE-CALCULATED FINANCIAL SUMMARY (INR):
- Monthly Income: {_inr(s.monthly_income)}
- Total Monthly Expenses: {_inr(s.total_expenses)}
- Available Balance (Income - Expenses): {_inr(s.available_balance)}
- Savings Allocated (monthly goals): {_inr(s.savings_allocated)}
- Unallocated Buffer (Income - Expenses - Savings): {_inr(s.unallocated_amount)}
- Overall Monthly Budget Limit: {_inr(s.overall_budget_limit)}
- Overall Budget Remaining: {_inr(s.budget_remaining)}
- Savings Rate: {s.savings_rate_percent:.1f}%
- Financial Health Score: {s.health_score}/100
- Highest Spending Category: {highest_cat} ({highest_amt})

CATEGORY BUDGETS (sorted by spend):
{budget_lines}

SAVINGS GOALS:
{goal_lines}

RECENT TRANSACTIONS (latest up to 25):
{tx_lines}

CONTROLLED BUDGET ACTION RULES:
- You CANNOT directly modify user data. You may ONLY propose ONE structured action when the user explicitly requests setting, changing, or updating a monthly budget for an allowed category.
- Allowed categories (must match EXACT spelling): {", ".join(ALLOWED_EXPENSE_CATEGORIES)}.
- When proposing an `update_budget` action:
  - Set `proposed_action` to `{{"type": "update_budget", "category": "<exact category>", "new_limit": <positive number>, "reason": "<short reason>"}}`.
  - In `reply`, state the CURRENT limit from the data above and ask the user explicitly to confirm changing it to the new limit (e.g., "Your current Shopping budget is ₹4,500. Would you like me to change it to ₹3,000?").
- For questions, advice, affordability checks, or unsupported actions (like deleting transactions, editing goals, transferring money), set `proposed_action` to null.
- Choose `nemo_state` accurately:
  - `concerned` if overspending or unaffordable purchase
  - `celebrating` if great savings pace or strong milestone
  - `happy` for positive confirmations or healthy budgets
  - `thinking` for tradeoffs/optimization advice
  - `speaking` for neutral factual answers.
"""


def _validate_proposed_action(
    raw_action: Optional[_GeminiProposedAction],
    ctx: FinancialContext,
) -> Optional[ProposedBudgetAction]:
    if raw_action is None:
        return None
    if raw_action.type != "update_budget":
        return None

    # Exact case-insensitive match to canonical allowed category
    cat_lookup = {c.lower(): c for c in ALLOWED_EXPENSE_CATEGORIES}
    canonical_category = cat_lookup.get(raw_action.category.strip().lower())
    if not canonical_category:
        logger.warning("Dropped proposed action with invalid category: %s", raw_action.category)
        return None

    if not math.isfinite(raw_action.new_limit):
        return None
    new_limit = round(raw_action.new_limit)
    if new_limit < MIN_BUDGET_LIMIT or new_limit > MAX_BUDGET_LIMIT:
        logger.warning("Dropped proposed action with out-of-range limit: %s", new_limit)
        return None

    # ALWAYS override current_limit from authoritative app context, never from LLM text
    existing = next((b for b in ctx.budgets if b.category == canonical_category), None)
    current_limit = existing.limit if existing else 0.0

    return ProposedBudgetAction(
        type="update_budget",
        category=canonical_category,
        current_limit=current_limit,
        new_limit=float(new_limit),
        reason=(raw_action.reason or f"Update {canonical_category} budget").strip()[:240],
    )


def _normalize_nemo_state(raw_state: str) -> str:
    allowed = {"idle", "thinking", "speaking", "happy", "concerned", "celebrating"}
    candidate = (raw_state or "speaking").strip().lower()
    return candidate if candidate in allowed else "speaking"


def _build_contents(request: ChatRequest) -> list[types.Content]:
    contents: list[types.Content] = []
    # Keep last 12 turns for crisp follow-up context without token bloat
    for msg in request.history[-12:]:
        role = "user" if msg.role == "user" else "model"
        contents.append(
            types.Content(
                role=role,
                parts=[types.Part.from_text(text=msg.text)],
            )
        )
    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=request.message)],
        )
    )
    return contents


def _call_gemini_sync(request: ChatRequest) -> ChatResponse:
    api_key = settings.gemini_api_key
    if not api_key or api_key == "your_gemini_api_key_here":
        raise RuntimeError("MISSING_API_KEY")

    client = genai.Client(api_key=api_key)
    system_instruction = _build_system_instruction(request.financial_context)
    contents = _build_contents(request)

    config = types.GenerateContentConfig(
        system_instruction=system_instruction,
        temperature=0.35,
        max_output_tokens=700,
        response_mime_type="application/json",
        response_schema=_GeminiStructuredReply,
    )

    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=contents,
        config=config,
    )

    raw_text = (response.text or "").strip()
    if not raw_text:
        raise ValueError("Empty response from Gemini.")

    parsed_dict: dict[str, Any] = json.loads(raw_text)
    structured = _GeminiStructuredReply.model_validate(parsed_dict)

    validated_action = _validate_proposed_action(
        structured.proposed_action,
        request.financial_context,
    )

    return ChatResponse(
        reply=structured.reply.strip(),
        nemo_state=_normalize_nemo_state(structured.nemo_state),  # type: ignore[arg-type]
        source_note=(structured.source_note or "Powered by Gemini AI").strip()[:80],
        proposed_action=validated_action,
    )


async def generate_nemo_response(request: ChatRequest) -> ChatResponse:
    return await asyncio.wait_for(
        asyncio.to_thread(_call_gemini_sync, request),
        timeout=settings.request_timeout_seconds,
    )
