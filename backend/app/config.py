import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

ALLOWED_EXPENSE_CATEGORIES: tuple[str, ...] = (
    "Housing",
    "Food & Dining",
    "Transport",
    "Utilities",
    "Shopping",
    "Health",
    "Entertainment",
    "Subscriptions",
)

MIN_BUDGET_LIMIT = 1
MAX_BUDGET_LIMIT = 10_000_000


class Settings:
    @property
    def gemini_api_key(self) -> str:
        # Read dynamically so updating .env takes effect without stale empty env values
        load_dotenv(BASE_DIR / ".env", override=True)
        return os.getenv("GEMINI_API_KEY", "").strip()

    @property
    def gemini_model(self) -> str:
        return os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"

    @property
    def allowed_origins(self) -> list[str]:
        raw = os.getenv("ALLOWED_ORIGINS", "*").strip()
        if not raw or raw == "*":
            return ["*"]
        return [origin.strip() for origin in raw.split(",") if origin.strip()]

    @property
    def request_timeout_seconds(self) -> float:
        try:
            val = float(os.getenv("REQUEST_TIMEOUT_SECONDS", "25"))
            return max(5.0, min(60.0, val))
        except ValueError:
            return 25.0


settings = Settings()
