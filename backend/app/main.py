import asyncio
import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .gemini_service import generate_nemo_response
from .schemas import ChatRequest, ChatResponse

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("nemo.api")

app = FastAPI(
    title="Nemo AI Financial Companion API",
    version="1.0.0",
    description="FastAPI backend integrating Google Gemini via the official google-genai SDK.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/health")
async def health_check() -> dict[str, object]:
    key_configured = bool(
        settings.gemini_api_key and settings.gemini_api_key != "your_gemini_api_key_here"
    )
    return {
        "status": "ok",
        "service": "nemo-ai-backend",
        "model": settings.gemini_model,
        "gemini_key_configured": key_configured,
    }


@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest) -> ChatResponse:
    try:
        return await generate_nemo_response(payload)
    except RuntimeError as exc:
        if "MISSING_API_KEY" in str(exc):
            raise HTTPException(
                status_code=503,
                detail="GEMINI_API_KEY is not configured in backend/.env.",
            ) from exc
        logger.exception("Runtime error in /api/chat")
        raise HTTPException(status_code=502, detail="AI service runtime error.") from exc
    except asyncio.TimeoutError as exc:
        logger.warning("Gemini request timed out after %.1fs", settings.request_timeout_seconds)
        raise HTTPException(
            status_code=504,
            detail="Nemo AI took too long to respond. Please try again.",
        ) from exc
    except ValueError as exc:
        logger.warning("Malformed response from Gemini: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="Nemo AI returned an unreadable response. Please retry.",
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected error calling Gemini API")
        raise HTTPException(
            status_code=502,
            detail=f"Unable to reach Gemini right now ({type(exc).__name__}).",
        ) from exc
