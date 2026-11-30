# TripSync – Smart Group Trip Planner & Expense Tracker

![Build Status](https://img.shields.io/badge/build-passing-brightgreen) ![Java](https://img.shields.io/badge/java-17-orange) ![Jakarta Servlets](https://img.shields.io/badge/jakarta--servlet-6.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Vercel](https://img.shields.io/badge/vercel-live-black) ![Docker](https://img.shields.io/badge/docker-ready-blue)

> **Plan together. Spend transparently. Travel safely. Preserve memories.**

🌐 **Live Demo:** [https://trip-sync-psi-six.vercel.app/](https://trip-sync-psi-six.vercel.app/)

![TripSync Dashboard Preview](docs/preview.png)

TripSync is a full-stack group trip management platform built for student travel and collaborative group expenses. It replaces scattered messaging groups and spreadsheets with one centralized system for planning, expense tracking, safety, and preserving trip memories.

---

## 🔑 Test Credentials & Role Permissions

The system includes pre-seeded travel accounts for immediate evaluation:

| Role | Email | Password | Permissions & Walkthrough Scope |
|---|---|---|---|
| **LEADER** | `alex@tripsync.io` | `Test@123` | **Trip Architect:** Create trips, configure budget caps, generate unique 8-character invite codes, finalize expense balances, and assign member roles. |
| **MEMBER** | `sarah@tripsync.io` | `Test@123` | **Collaborative Traveler:** Log multi-category expenses (Hotel, Food, Fuel, Tickets), view net balance breakdown, settle debts via "Pay via UPI" QR modal, and manage packing checklist. |
| **MEMBER** | `rohit@tripsync.io` | `Test@123` | **Social Explorer:** Contribute to day-wise itinerary, vote on group activities, upload trip memories with photo captions, and export trip expense ledgers to CSV. |

> 💡 **Live Interactive Demo Mode:** Visiting the live Vercel deployment loads an interactive demo of the "Goa Coastal Roadtrip & Beach Getaway", featuring a real-time SVG Donut Chart for expense distribution, member balances, interactive "Pay via UPI" QR modal, and CSV export.

---

## 💼 Resume Highlights (Why This Project Stands Out)

- **Greedy Debt Settlement Algorithm:** Reduces complex multi-party debt networks from \(O(N^2)\) bilateral payments to \(O(N)\) minimal settlements using a two-pointer creditor/debtor balancing queue.
- **Modern Jakarta EE 10 Architecture:** Developed with Jakarta Servlets 6, connection-pooled JDBC, and clean DAO layers without external framework dependencies.
- **PWA & Offline Resilience:** Progressive Web App equipped with Service Worker (`sw.js`) and Cache Storage API for reliable offline itinerary and expense access during remote travel.
- **Real-Time Payment Integration:** Generates dynamic UPI payment QR codes (`upi://pay?pa=...`) for instant cross-member bank settlements.

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | Java 17, Jakarta Servlet 6, JDBC, MySQL 8 |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (SPA), Fetch API |
| **Architecture** | DAO Pattern, JDBC Utility, REST-style Servlets, Session Auth |
| **Testing & CI** | JUnit 5, Mockito, H2 Database (In-Memory) |
| **Containers & Cloud** | Docker, Docker Compose, Tomcat 10.1, Vercel (`vercel.json`) |

---

## Debt Settlement Engine Architecture

TripSync uses a greedy creditor/debtor matching algorithm to minimize the total number of transactions required to settle group debts:

```mermaid
flowchart TD
    A[Expense Splits Database] --> B[Calculate Net Balance per Member]
    B --> C{Net Balance Status}
    C -->|Net Balance > 0| D[Creditors Queue]
    C -->|Net Balance < 0| E[Debtors Queue]
    D --> F[Sort Creditors Descending]
    E --> G[Sort Debtors Descending]
    F --> H[Iterative Greedy Matching]
    G --> H
    H --> I[Minimum Transaction Settlement List]
```

---

## Features

- **Authentication** – Register, login, forgot/reset password, session management.
- **Trip Management** – Create trips, generate 8-character invite codes, join via code, role-based access.
- **Expense Tracker** – Category tagging, custom splits, receipt uploads, budget warnings.
- **Settlement Calculator** – Minimum-transaction "who owes whom" greedy algorithm.
- **Itinerary Builder** – Day-wise plans with member activity suggestions.
- **Shared Checklist** – Packing coordination (Bringing / Not Bringing status).
- **Emergency & Safety** – Trusted contacts, emergency info, live location sharing.
- **Memory Vault** – Photo gallery, captions, likes, organized by day/location.
- **Analytics** – Budget vs spent, category breakdown pie charts, member net balances.

---

## Setup & Deployment

### Option 1: Vercel Deployment (Frontend WebApp)

TripSync includes a custom `vercel.json` for single-page web app hosting on Vercel:

1. Import the repository into [Vercel Dashboard](https://vercel.com/new).
2. Set Root Directory to `SmartGroupTripPlannerAndExpenseTracker`.
3. Deploy!

### Option 2: Docker Compose (Full Stack Tomcat + MySQL)

Run the database and Tomcat application with 1 command:

```bash
docker compose up --build -d
```
Access the application at `http://localhost:8080/`.

### Option 3: Local Manual Setup

#### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8+
- Apache Tomcat 10+ (Jakarta EE 10)

#### 1. Database Setup
```bash
mysql -u root -p < database/schema.sql
```

#### 2. Environment Configuration
`JdbcUtil` dynamically detects environment variables (`DB_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`). Alternatively, set `db.properties`:
```bash
cp src/main/resources/db.properties.example src/main/resources/db.properties
```

#### 3. Build & Run Tests
```bash
mvn clean test package
```
Deploy `target/tripsync.war` to Apache Tomcat 10 `webapps/`.

---

## Testing

Run unit tests locally with H2 in-memory DB:

```bash
mvn test
```

Test coverage includes:
- Greedy debt settlement algorithm (`SettlementServiceTest`)
- Password hashing & token generation (`UtilityTests`)
- Invite code generator (`UtilityTests`)

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Sign in |
| `DELETE` | `/api/auth/logout` | Sign out |
| `GET` | `/api/auth/me` | Current user profile |
| `GET` | `/api/trips` | List user's trips |
| `POST` | `/api/trips` | Create new trip |
| `POST` | `/api/trips/{id}/join` | Join trip via invite code |
| `GET` | `/api/expenses?tripId=` | List expenses |
| `POST` | `/api/expenses` | Add expense |
| `GET` | `/api/expenses/settlements?tripId=` | Settlement calculation |
| `GET` | `/api/itinerary?tripId=` | Get itinerary |
| `GET` | `/api/checklist?tripId=` | Get shared checklist |

---

## License

MIT License – Built as a portfolio project for full-stack Java development.
