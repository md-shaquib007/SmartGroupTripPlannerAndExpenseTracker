# TripSync – Smart Group Trip Planner & Expense Tracker

![Build Status](https://img.shields.io/badge/build-passing-brightgreen) ![Java](https://img.shields.io/badge/java-17-orange) ![Jakarta Servlets](https://img.shields.io/badge/jakarta--servlet-6.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Vercel](https://img.shields.io/badge/vercel-live-black) ![Docker](https://img.shields.io/badge/docker-ready-blue)

> **Plan together. Spend transparently. Travel safely. Preserve memories.**

- **Live Web App (Vercel SPA + Offline Demo Engine):** [https://trip-sync-psi-six.vercel.app/](https://trip-sync-psi-six.vercel.app/)

![TripSync Dashboard Preview](docs/preview.png)

TripSync is a full-stack group trip management platform built for collaborative student travel and shared group expenses—combining trip creation, invite codes, equal/custom expense splits, minimum-transaction settlement calculation, UPI QR settlement, day-by-day itineraries, packing checklists, safety cards, and a shared memory vault.

---

## Test Credentials & Role Permissions

Sign in on `/login` using **Quick Demo Sign-In**, the interactive hero button (`Launch Interactive Demo`), or manual email/password registration:

| Role | Email | Password | Permissions & Walkthrough Scope |
|---|---|---|---|
| **LEADER** | `alex@tripsync.io` | `Test@123` | **Trip Architect:** Create/archive trips, generate 8-character invite codes, manage group budget, transfer leadership (`Make Leader`), remove members, and inspect settlement & category analytics. |
| **MEMBER** | `sarah@tripsync.io` | `Test@123` | **Collaborative Traveler:** Join trips by invite code, log multi-category expenses (`FOOD`, `FUEL`, `HOTEL`, `TICKETS`, etc.), search & export CSV expense ledgers, settle dues via the **Pay via UPI** QR modal, toggle packing checklist status, and like/post memories. |
| **MEMBER** | `rohit@tripsync.io` | `Test@123` | **Participant:** Contribute itinerary days/activities, update trip emergency/safety contacts, and view timeline audit events. |

> **Automatic Offline Demo Engine:** Whenever the Jakarta Servlet backend is unreachable (`404`, `405`, `>=500`, HTML static response, or network failure), `api.js` + `app.js` transparently activate the client-side `localStorage` engine (`tripsync_demo_state`, `tripsync_demo_accounts`, `tripsync_demo_user`). Signed-in sessions, newly created trips, expenses, checklist states, password resets (`DEMO-RESET-2026`), and registered traveler accounts persist cleanly across browser reloads, with strict `LEADER` vs `MEMBER` role enforcement.

---

## Debt Settlement Engine & Highlights

- **Greedy Settlement Algorithm (`O(N log N)`):** Balances per-member net contributions (`paid - fairShare`) into creditor/debtor queues to minimize total cross-member transfers.
- **Interactive Analytics & Payments:** Dynamic SVG category spending donut chart, live search filter across expenses, 1-click CSV export (`tripsync-expenses-<tripId>.csv`), and dynamic UPI QR (`upi://pay?...`) settlement modal.
- **PWA & Per-Trip Scoping:** Supports light/dark theme toggle, Service Worker (`sw.js`), and isolated per-trip members, itineraries, checklists, memories, and emergency cards.

```mermaid
flowchart TD
    A[Expense Splits Ledger] --> B[Compute Net Balance per Member]
    B --> C{Net Balance}
    C -->|Positive| D[Creditors Sorted Descending]
    C -->|Negative| E[Debtors Sorted Descending]
    D --> F[Greedy Two-Pointer Matching]
    E --> F
    F --> G[Minimal UPI Settlement Plan]
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 17, Jakarta Servlet 6, JDBC, HikariCP/Pooled MySQL 8 |
| **Frontend** | HTML5, CSS3, Vanilla JS SPA (`js/api.js`, `js/app.js`), Bootstrap Icons, Fetch API |
| **Testing** | JUnit 5, Mockito, H2 Database (In-Memory), Playwright E2E |
| **Deployment** | Docker, Docker Compose, Apache Tomcat 10.1, Vercel (`vercel.json`) |

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create traveler account |
| `POST` | `/api/auth/login` | Authenticate and establish session cookie |
| `DELETE` | `/api/auth/logout` | Sign out and clear session |
| `GET` | `/api/auth/me` | Fetch current user session |
| `POST` | `/api/auth/forgot-password` & `/reset-password` | Password recovery flow |
| `GET` / `POST` | `/api/trips` | List or create trips |
| `POST` | `/api/trips/0/join` | Join trip via invite code |
| `GET` / `POST` | `/api/expenses` & `/api/expenses/settlements` | Track expenses & compute minimal settlements |
| `GET` / `POST` / `PUT` | `/api/itinerary`, `/api/checklist`, `/api/memories`, `/api/emergency`, `/api/analytics` | Manage itinerary, packing list, memories, safety card, and analytics |

---

## Setup & Deployment

### Option 1: Vercel (Static SPA + Offline Demo Mode)

Root Directory: `SmartGroupTripPlannerAndExpenseTracker` — deploys `src/main/webapp` cleanly via `vercel.json`.

### Option 2: Docker Compose (Tomcat 10 + MySQL)

```bash
docker compose up --build -d
```

Access at `http://localhost:8080/`.

### Option 3: Local Build & Testing

1. Initialize MySQL with `database/schema.sql`.
2. Configure `DB_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS` (or copy `src/main/resources/db.properties.example` to `src/main/resources/db.properties`).
3. Build & test:
   ```bash
   mvn clean test package
   ```
   Verified **10/10 JUnit tests passing** (`SettlementServiceTest`, `UtilityTests`) using H2 in-memory DB.

---

## License

MIT License – Educational & full-stack Java portfolio project.
