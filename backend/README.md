# vigOR Backend with Google Routes + Environmental Data + Nemotron

## Setup

```bash
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux
```

Edit `.env` with your own keys. Do not commit `.env` to GitHub.

## Run

```bash
python app.py
```

Backend runs at:

```text
http://127.0.0.1:5000
```

## Analyze routes endpoint

```http
POST /api/analyze-routes
Content-Type: application/json
```

Example body:

```json
{
  "origin": { "lat": 45.5898, "lng": -122.5951 },
  "destination": { "lat": 45.5189, "lng": -122.6793 },
  "transport": "driving",
  "user": {
    "age": 20,
    "asthma_level": 3,
    "allergy": "pollen"
  }
}
```

## Chat endpoint

```http
POST /api/chat
Content-Type: application/json
```

Example body:

```json
{
  "message": "Why is route 2 risky?",
  "context": { "analysis": {}, "routes": [] }
}
```
