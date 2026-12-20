# Nemo AI Backend (FastAPI + Google Gen AI SDK)

## Quick Start

1. Create and activate a virtual environment:
   ```powershell
   cd D:\nemo-ai\backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. Add your Google Gemini API key to `backend/.env` (never commit `.env` and never put this key inside the React Native app):
   ```env
   GEMINI_API_KEY=your_real_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Run the API server:
   ```powershell
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
4. Endpoints:
   - `GET /health` — Server status & whether `GEMINI_API_KEY` is configured.
   - `POST /api/chat` — Context-aware Gemini chat with controlled `update_budget` action proposals.

## Connecting From Your Device

- **Web / iOS Simulator:** `http://localhost:8000` (default)
- **Android Emulator:** `http://10.0.2.2:8000` (default on Android)
- **Physical Android Phone (Expo Go / APK):** Set `EXPO_PUBLIC_API_URL=http://<YOUR_PC_LAN_IP>:8000` when starting Expo (note: this contains only the server URL, never any API key).
