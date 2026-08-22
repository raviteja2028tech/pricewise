# PriceWise 🛒

AI-powered e-commerce aggregation, price tracking, and deal intelligence platform tailored for Indian marketplaces.

---

## 🌟 Features
- **Dynamic Live Multi-Source Search**: Dynamically queries connected marketplace adapters with natural language intent parsing (`microphones`, `headphones`, `mouse`, `laptop`, `phone`, `shoes`, etc.).
- **Deterministic Category & Price Intent Validation**: Hard price filter (`price <= maxPrice`) and category keyword validator to eliminate out-of-budget or irrelevant items.
- **Auto-Canonical Ingestion**: Discovered live offers are automatically ingested into MongoDB as canonical `Product` documents with unique ObjectIds and slugs.
- **Smart Product Routing & Store Links**: Opens internal PriceWise deal pages for canonical catalog items or direct merchant purchase URLs for live offers.
- **30-Day Price History**: Visual price drop tracking and historical comparison graphs.
- **AI Deal Intelligence**: Google Gemini LLM verdicts evaluating discounts, historical lows, and store value.
- **Price Drop Alerts**: Target price monitoring with notification system.
- **User Dashboard & Atomic Product Saving**: Saved products and search history persistence.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS, Lucide React, Zustand, Axios, React Router DOM 7 |
| **Backend** | Node.js (ESM), Express.js, Mongoose 8, JWT Auth, Helmet, Rate Limiter |
| **Database** | MongoDB (Local / Atlas Cloud) |
| **Caching & Queues** | Redis (with graceful memory fallback), BullMQ |
| **AI Engine** | Google Gemini (`gemini-1.5-flash`) + Rule-based fallback |

---

## 📡 Source Connector Status Matrix

| Source Connector | Type | Status | Requirements |
|---|---|---|---|
| **DummyJSON** | Development Fallback | `🟡 DEMO` | Included for local testing |
| **Flipkart** | Official Affiliate API 1.0 | `🔴 NOT CONFIGURED` | Requires `FLIPKART_AFFILIATE_ID` & `FLIPKART_TOKEN` |
| **Amazon India** | PA-API 5.0 | `🔴 NOT CONFIGURED` | Requires `AMAZON_ACCESS_KEY` & `AMAZON_PARTNER_TAG` |
| **Myntra** | Affiliate Feed | `⚪ NOT CONFIGURED` | Partner feed pending |
| **AJIO** | Affiliate Feed | `⚪ NOT CONFIGURED` | Partner feed pending |
| **Puma** | Direct Merchant Feed | `⚪ NOT CONFIGURED` | Direct merchant API pending |

---

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure MONGO_URI, JWT_SECRET, and optional API keys in .env
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Production Build & Test
```bash
# Frontend build
cd frontend
npm run build

# API Audit Test
node scratch/test_audit.js
```

---

## 📄 Project Documentation
Full architectural handoff blueprint available in [`docs/PROJECT_HANDOFF.md`](file:///c:/Users/ravit/OneDrive/Desktop/projects/client-01/docs/PROJECT_HANDOFF.md).
