# PriceWise 🛒

AI-powered product comparison and price-intelligence platform for India.

Search across Amazon, Flipkart, Myntra, AJIO, and Puma. Compare prices, track deals, get AI recommendations.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express + Mongoose |
| AI Service | Python + FastAPI |
| Database | MongoDB Atlas |
| Cache/Jobs | Redis + BullMQ |

## Quick Start

```bash
# Backend
cd backend && npm install && npm run dev

# Frontend
cd frontend && npm install && npm run dev

# AI Service
cd ai-service && pip install -r requirements.txt && uvicorn main:app --reload
```

## Environment Variables

See `backend/.env.example`, `frontend/.env.example`, `ai-service/.env.example`.
