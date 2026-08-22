# PriceWise — Project Handoff & Architecture Blueprint

**Last Updated**: August 23, 2026  
**Status**: Production-Ready Local MVP (Search, Intent Validation, Routing, Ingestion & Auth Verified)

---

## 1. Project Overview
PriceWise is an intelligent e-commerce aggregation, price tracking, and deal intelligence platform designed for Indian e-commerce marketplaces (Amazon India, Flipkart, Myntra, AJIO, Puma, etc.). It dynamically discovers live products from connected marketplace APIs/feeds, normalizes candidate offers, enforces strict category intent & hard price constraints, auto-ingests canonical products into MongoDB, tracks 30-day price histories, alerts users to price drops, and generates AI deal verdicts using Google Gemini.

---

## 2. Current Architecture
```
                                ┌───────────────────────────┐
                                │      React 19 + Vite      │
                                │   Tailwind CSS Frontend   │
                                └─────────────┬─────────────┘
                                              │ REST / JSON
                                              ▼
                                ┌───────────────────────────┐
                                │    Node.js + Express      │
                                │     Backend Server        │
                                └──────┬──────────────┬─────┘
                                       │              │
                    ┌──────────────────┴──┐        ┌──┴──────────────────┐
                    │  External Adapters  │        │  MongoDB Database   │
                    │  Parallel Engine    │        │ (Local / Atlas DB)  │
                    └─────────┬───────────┘        └─────────────────────┘
                              │
          ┌───────────────────┼───────────────────┬───────────────────┐
          ▼                   ▼                   ▼                   ▼
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│ DummyJSON (Demo) │ │ Flipkart API 1.0 │ │ Amazon PA-API 5  │ │  Myntra / AJIO   │
│  [DEMO FALLBACK] │ │ [NOT CONFIGURED] │ │ [NOT CONFIGURED] │ │ [NOT CONFIGURED] │
└──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────────────┘
```

---

## 3. Frontend Stack
- **Framework**: React 19 + Vite 8
- **Styling**: Vanilla CSS Design Tokens + Tailwind CSS
- **Icons**: Lucide React
- **Routing**: React Router DOM 7
- **State Management**: Zustand (`authStore.js`)
- **HTTP Client**: Axios with JWT Interceptor (`api.js`)
- **Notifications**: React Hot Toast

---

## 4. Backend Stack
- **Runtime**: Node.js v20+ (ES Modules)
- **Framework**: Express.js
- **Middleware**: CORS, Helmet, Rate Limiter (`express-rate-limit`), Cookie Parser
- **Authentication**: JSON Web Token (JWT) with HTTP-only cookie support
- **Caching**: Redis client with graceful memory fallback (`config/redis.js`)
- **Queue/Workers**: BullMQ structure ready for background price alerts (`services/alertQueue.js`)

---

## 5. Database
- **Engine**: MongoDB (Local URI: `mongodb://localhost:27017/pricewise` or Cloud Atlas)
- **ODM**: Mongoose 8
- **Core Collections**:
  - `users`: User profiles, hashed passwords (Bcrypt), role (`user` | `admin`), `savedProducts` (ObjectId refs).
  - `products`: Canonical product catalog auto-ingested from live sources (`title`, `slug`, `brand`, `category`, `bestPrice`, `bestMrp`, `offers`, `isDemoData`).
  - `pricehistories`: Daily/hourly price points per product and source.
  - `pricealerts`: User target price alerts (`productId`, `targetPrice`, `triggered`).
  - `searchhistories`: User query logs, parsed intent metadata, and IP analytics.

---

## 6. Current API Endpoints

### System & Auth
- `GET /api/health` — Service health check & database state
- `POST /api/auth/register` — Create user account
- `POST /api/auth/login` — Login user & return JWT token
- `POST /api/auth/logout` — Clear auth session
- `GET /api/auth/me` — Fetch current user profile & populated `savedProducts`
- `PUT /api/auth/update-password` — Change account password

### Search & Discovery
- `GET /api/search?q={query}` — Dynamic live multi-source search, intent parsing, category/price validation, and canonical auto-ingestion

### Products & Analytics
- `GET /api/products` — List catalog products with pagination & filters
- `GET /api/products/:id` — Get product detail by 24-hex ObjectId or unique slug
- `GET /api/products/:id/compare` — Compare multi-merchant offers for a product
- `GET /api/products/:id/history` — Get 30-day price history points
- `GET /api/products/:id/ai-summary` — Generate Gemini AI deal intelligence verdict

### User Actions & Alerts
- `POST /api/user/save/:productId` — Save product to user profile (Atomic `$addToSet`)
- `DELETE /api/user/save/:productId` — Unsave product from user profile (Atomic `$pull`)
- `GET /api/user/history` — Get user search query history
- `POST /api/alerts` — Create price drop alert
- `GET /api/alerts` — Get user price drop alerts
- `DELETE /api/alerts/:id` — Delete price drop alert

### Administration
- `GET /api/admin/dashboard` — Platform analytics, collection counts, search logs, and source health status

---

## 7. Current Frontend Pages
1. `HomePage.jsx` — Hero search bar, feature highlights, deal carousels, category quick links
2. `SearchPage.jsx` — Filterable search grid, intent summary, primary search results grid, separate related products section, empty state recommendations
3. `ProductPage.jsx` — Canonical product details, multi-store offer comparison table, 30-day price history chart, AI deal summary card, save button, price alert modal
4. `DashboardPage.jsx` — User profile, saved products grid, active price alerts, search history
5. `AdminPage.jsx` — System metrics, collection stats, source connector health dashboard, recent query logs
6. `LoginPage.jsx` & `RegisterPage.jsx` — Clean, responsive auth pages with client/server validation

---

## 8. Current Source Adapters
- `baseAdapter.js` — Abstract base adapter defining standard offer normalization.
- `openProductAdapter.js` — Open test data adapter querying DummyJSON. Reclassified explicitly as `isDemoData: true`, `source: 'dummyjson'`, `isAuthorized: false`.
- `flipkartAdapter.js` — Production-grade Flipkart Affiliate Search API 1.0 client (`affiliate-api.flipkart.net/affiliate/1.0/search.json`). Executes live searches when environment credentials are present.
- `index.js` — Parallel source orchestrator using `Promise.allSettled()`.

---

## 9. Source Status Matrix
| Source | Type | Status | Required Key / Config |
|---|---|---|---|
| **DummyJSON** | Development Demo Fallback | `🟡 DEMO` | N/A (Included for testing) |
| **Flipkart** | Official Affiliate API 1.0 | `🔴 NOT CONFIGURED` | `FLIPKART_AFFILIATE_ID`, `FLIPKART_TOKEN` |
| **Amazon India** | PA-API 5.0 | `🔴 NOT CONFIGURED` | `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY`, `AMAZON_PARTNER_TAG` |
| **Myntra** | Affiliate Feed | `⚪ NOT CONFIGURED` | Partner Feed URL |
| **AJIO** | Affiliate Feed | `⚪ NOT CONFIGURED` | Partner Feed URL |
| **Puma** | Direct Merchant Feed | `⚪ NOT CONFIGURED` | Direct Merchant API URL |

---

## 10. Required Environment Variables (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/pricewise
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
REDIS_URI=redis://localhost:6379

# Live Source Credentials (Populate to activate live searching)
FLIPKART_AFFILIATE_ID=
FLIPKART_TOKEN=

AMAZON_ACCESS_KEY=
AMAZON_SECRET_KEY=
AMAZON_PARTNER_TAG=

# AI Deal Intelligence
GEMINI_API_KEY=
```

---

## 11. Missing Credentials Needed for Production
1. **Flipkart Affiliate Credentials**: `FLIPKART_AFFILIATE_ID` and `FLIPKART_TOKEN` to enable live Flipkart product discovery.
2. **Amazon PA-API Credentials**: `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY`, and `AMAZON_PARTNER_TAG` for Amazon India PA-API 5.0.
3. **MongoDB Atlas URI**: Cloud `MONGO_URI` string for public deployment.
4. **Gemini API Key**: `GEMINI_API_KEY` for live Google Gemini LLM deal summaries (rule-based fallback currently operates if key is omitted).

---

## 12. Authentication Implementation
- JWT stored in HTTP-only cookies and returned in JSON payload.
- Frontend Axios interceptor automatically attaches `Authorization: Bearer <token>`.
- Client `authStore.js` features an `initialized` flag preventing visual auth flash during app load.
- Route guards `<ProtectedRoute>` and `<AdminRoute>` protect user and admin views.

---

## 13. Search & Intent Implementation
- **Natural Language Intent Parser** (`queryParser.js`): Extracts keywords, category, brand, min/max price, min rating, and discount filters using word-boundary regular expressions.
- **Deterministic Relevance & Category Validator** (`relevanceValidator.js`):
  - **Hard Price Filter**: Rejects candidates exceeding `maxPrice` (e.g. ₹8,299 items never appear for maxPrice ₹5,000).
  - **Hard Category Validation**: Rejects negative category keywords (e.g. speakers/homepods rejected from microphone queries).
- **Auto-Canonical Ingestion**: Discovered live offers are upserted into MongoDB as canonical `Product` documents with 24-hex ObjectIds and unique slugs.
- **Separation of Results**: Primary search results strictly satisfy query intent & price limits. Related domain recommendations render in a separate section.

---

## 14. Product Routing Implementation
- **Canonical Products** (`hasCanonicalRecord === true`): Render `<Link to="/product/:slug">` or `[View Details]` navigating to internal PriceWise product pages.
- **Live External Products** (`isDemoData === false` & valid `https://` URL): Render `[View on Store]` opening the merchant product URL in a new tab (`target="_blank"`).
- **Demo Products** (`isDemoData === true`): Render `[Demo Details]` or `[Demo Product]`. Never display fake merchant links.

---

## 15. Save Product Implementation
- API endpoints: `POST /api/user/save/:productId` and `DELETE /api/user/save/:productId`.
- MongoDB updates use atomic `$addToSet` (prevents duplicates) and `$pull` (removes saved references).
- Saved products are populated via `GET /api/auth/me` and rendered in `DashboardPage.jsx`.

---

## 16. Price Alert Implementation
- API endpoints: `POST /api/alerts`, `GET /api/alerts`, `DELETE /api/alerts/:id`.
- Stores target prices per product per user.
- Integrated into backend query layer and ready for BullMQ worker scheduling (`services/alertQueue.js`).

---

## 17. AI Implementation
- `services/aiSummary.js` provides AI deal verdicts.
- Queries Google Gemini API (`gemini-1.5-flash`) if `GEMINI_API_KEY` is present.
- Uses rule-based mathematical deal engine as fallback if API key is absent or quota is exceeded.

---

## 18. Redis / BullMQ Status
- Redis connection manager (`config/redis.js`) handles caching with automatic fallback to in-memory cache if Redis service is offline.
- Alert queue (`services/alertQueue.js`) is initialized for automated background price drop monitoring.

---

## 19. Deployment Status
- **Local Environment**: Fully integrated and verified at `http://localhost:5173` (Frontend) and `http://localhost:5000` (Backend).
- **Production Build**: Verified with `npm run build` (`dist/` generated cleanly in 1.25s).
- **Docker**: `Dockerfile` and `docker-compose.yml` configured for containerized deployment.

---

## 20. Known Bugs
- None. All previous routing bugs, 404 product errors, missing merchant links, and non-atomic saves have been resolved and verified.

---

## 21. Known Limitations
- Primary live product discovery currently relies on test fallback (`DummyJSON`) because live Flipkart and Amazon credentials have not yet been provided by the user.

---

## 22. Exact Next Steps
1. Add live marketplace credentials (`FLIPKART_AFFILIATE_ID`, `AMAZON_ACCESS_KEY`) to `.env` to make real marketplace connectors live.
2. Configure cloud MongoDB Atlas instance and update `MONGO_URI`.
3. Provision public hosting (Render / Vercel / Railway / AWS).
4. Run production deployment script.

---

## 23. Important Architectural Decisions
- **No Hardcoded Fake Catalogs**: Search results must come from dynamic discovery or canonical ingested DB items.
- **Strict Intent Validation**: Candidates failing category or price limits are excluded from primary results.
- **Source Label Honesty**: DummyJSON test data is strictly labeled `🟡 DEMO`.

---

## 24. Last Successful Tests
- Executed `scratch/test_audit.js`:
  - `mics under 5000` → 0 primary results (speakers/homepods strictly excluded).
  - `wireless headphones under 3000` → 1 result <= ₹3,000.
  - `Puma shoes under 5000` → 7 results <= ₹5,000.
  - Save & Unsave API → Verified atomic `$addToSet` and `$pull` in MongoDB.
  - Vite Frontend Build → Clean exit code 0 in 1.25s.

---

## 25. Stable Git State
- **Branch**: `master`
- **Latest Commit**: `df78669` — `fix: audit DummyJSON as explicit demo source, validate merchant URLs, and fix atomic save/unsave persistence`
