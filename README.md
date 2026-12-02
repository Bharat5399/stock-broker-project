<p align="center">
  <img src="branding/logo-full.svg" alt="Axovest" width="280">
</p>

<h3 align="center">Invest with purpose.</h3>

<p align="center">
  A full-stack stock trading platform: secure accounts, a live-updating watchlist,
  buy and sell orders, and a portfolio with real P&amp;L, built with React, Node.js, Express and MongoDB.
</p>

<p align="center">
  <a href="https://github.com/Bharat5399/stock-broker-project/actions/workflows/ci.yml"><img src="https://github.com/Bharat5399/stock-broker-project/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A520-339933?logo=node.js&logoColor=white" alt="Node 20+">
  <img src="https://img.shields.io/badge/react-18-61DAFB?logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/mongodb-atlas-47A248?logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/tests-34%20passing-10B981" alt="34 tests">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT">
</p>

> **Demo project.** Axovest is a learning and portfolio project. It is not a real broker, it does not connect to real markets, and it cannot hold or move real money. Prices are simulated and all cash is virtual.

<!-- Add your deployed links here once live:
**Live demo:** https://your-site.vercel.app · **Dashboard:** https://your-dashboard.vercel.app
-->

## Why this project

I wanted to build something closer to a real product than a to-do app. A trading platform forces the hard parts of full-stack work into the open: authentication, per-user data, money that must never go wrong, concurrent requests, and a UI that updates live. Every rule that touches money is enforced on the server and covered by tests.

<!-- Uncomment after adding images to docs/screenshots (see the README there)
## Screenshots

| Landing page | Dashboard |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Dashboard](docs/screenshots/dashboard.png) |
| **Placing an order** | **Holdings and P&L** |
| ![Order](docs/screenshots/order.png) | ![Holdings](docs/screenshots/holdings.png) |
-->

## Features

**Accounts and security**
- Sign up and log in with email and password. Passwords are hashed with bcrypt and sessions use signed, expiring JWT tokens.
- Every user sees only their own holdings, positions and orders. The server checks the token on every request.
- Rate limiting on login (10 failures per 15 minutes) and registration, security headers, request size limits and a central error handler that never leaks internals.

**Trading**
- Every account starts with ₹1,00,000 in virtual cash.
- **Buy** checks your funds, takes the cash and creates or updates the holding with a weighted average cost.
- **Sell** cannot exceed what you own, returns the cash and records the realised profit or loss.
- Orders are **market orders**: the server decides the price, so the browser can never choose its own.
- Cash and share changes use conditional database updates, so two orders at the same moment cannot overspend or oversell. If a step fails, the previous step is undone.

**Dashboard**
- Watchlist with simulated live prices (refreshes every 3 seconds) and one-click Buy and Sell.
- Holdings with live LTP, current value, P&L and day change. Totals are calculated, never typed in.
- Positions (today's trading), full order history with realised P&L, and a Funds page with cash, invested value, total equity and P&L.
- NIFTY 50 and SENSEX tickers (simulated).

## Architecture

```mermaid
flowchart LR
    U([User]) --> L["Landing site<br/>React · port 3000"]
    L -- "signup / login<br/>token in URL hash" --> D["Dashboard<br/>React · port 3001"]
    L -- REST --> A
    D -- "REST + Bearer token" --> A["API<br/>Express · port 3002"]
    A --> M[(MongoDB)]
    A --> S["Simulated market<br/>pure function of time"]
```

The project is three separate apps:

| App | Folder | Purpose |
|---|---|---|
| Landing site | `Frontend/` | Marketing pages, signup and login |
| Dashboard | `dashboard/` | The trading app (watchlist, holdings, orders, funds) |
| API | `Backend/` | Auth, trading engine, market data, database access |

### How an order flows

```mermaid
sequenceDiagram
    participant D as Dashboard
    participant A as API
    participant DB as MongoDB
    D->>A: POST /api/orders {name, qty, mode} + token
    A->>A: verify token, validate input, get server price
    alt BUY
        A->>DB: take cash IF funds >= cost (atomic)
        A->>DB: add shares, recalculate average cost
    else SELL
        A->>DB: remove shares IF qty owned >= qty (atomic)
        A->>DB: add cash, record realised P&L
    end
    A->>DB: save the order
    A-->>D: 201 {message, order, funds}
    D->>D: refresh holdings, funds and orders
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Bootstrap, Axios |
| Dashboard | React 18, React Router, Material UI icons, Chart.js, Axios |
| API | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Testing | Node's built-in test runner |
| CI | GitHub Actions |

## Getting started

**Prerequisites:** Node.js 20 or newer, and a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works).

```bash
git clone https://github.com/Bharat5399/stock-broker-project.git
cd stock-broker-project
```

**1. Configure each app.** Copy the example file in each folder to `.env` and fill it in:

```bash
cp Backend/.env.example Backend/.env        # add your MONGO_URL and a long random JWT_SECRET
cp Frontend/.env.example Frontend/.env
cp dashboard/.env.example dashboard/.env
```

**2. Install and run** (three terminals):

```bash
cd Backend   && npm install && npm run dev     # API        http://localhost:3002
cd Frontend  && npm install && npm start       # Landing    http://localhost:3000
cd dashboard && npm install && npm start       # Dashboard  http://localhost:3001
```

**3. Try it:** open http://localhost:3000/signup, create an account and you land in the dashboard with ₹1,00,000 to trade with.

### Environment variables

| App | Variable | Purpose |
|---|---|---|
| Backend | `MONGO_URL` | MongoDB connection string (required) |
| Backend | `JWT_SECRET` | Secret for signing tokens, 32+ characters in production (required) |
| Backend | `PORT` | Port to listen on (default 3002) |
| Backend | `CLIENT_ORIGINS` | Extra allowed frontend URLs, comma separated |
| Backend | `TRUST_PROXY` | Set to `1` behind a proxy so rate limiting sees real IPs |
| Frontend | `REACT_APP_API_URL`, `REACT_APP_DASHBOARD_URL` | API and dashboard addresses |
| dashboard | `REACT_APP_API_URL`, `REACT_APP_FRONTEND_URL` | API and landing-site addresses |

## API reference

All `/api` routes return JSON. Errors look like `{ "message": "..." }`. 🔒 means a `Authorization: Bearer <token>` header is required.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/auth/register` | Create an account, returns a token |
| POST | `/api/auth/login` | Log in, returns a token |
| GET | `/api/auth/me` 🔒 | The logged-in user |
| GET | `/api/market/quotes` 🔒 | Live (simulated) prices for all stocks |
| GET | `/api/market/indices` 🔒 | NIFTY 50 and SENSEX (simulated) |
| GET | `/api/holdings` 🔒 | Holdings with LTP, value, P&L |
| GET | `/api/positions` 🔒 | Today's trading activity |
| GET | `/api/orders` 🔒 | Order history, newest first |
| POST | `/api/orders` 🔒 | Place a market order `{ name, qty, mode: "BUY" \| "SELL" }` |
| GET | `/api/account` 🔒 | Cash, invested, equity, realised and unrealised P&L |
| POST | `/api/account/funds` 🔒 | Add virtual cash `{ amount }` |

## Project structure

```
Backend/
├── index.js              start-up: connect to MongoDB, listen, shut down cleanly
├── app.js                builds the Express app (no side effects, easy to test)
├── config/               environment, CORS origins, trading limits
├── routes/               URL -> controller mapping
├── controllers/          request handling (auth, orders, portfolio, account, market)
├── services/             business logic: trading engine, portfolio maths, market simulation
├── middleware/           auth, rate limiting, security headers, error handling, logging
├── model/ + schemas/     Mongoose models
├── utils/                AppError
└── tests/                34 tests + an in-memory database helper
Frontend/                 landing site (React)
dashboard/                trading dashboard (React)
branding/                 logo files and brand guide
.github/workflows/        CI
```

## Testing

```bash
cd Backend && npm test
```

34 tests, no database needed (the tests run the real app against a small in-memory stand-in for MongoDB). They cover:

- **Trading:** buying, weighted average cost, selling, realised P&L, overselling, insufficient funds, and funds cannot go negative
- **Isolation:** one user can never see another user's data
- **Auth:** validation, bcrypt hashing, duplicate emails, identical errors for unknown user and wrong password, token checks
- **Security:** headers, malformed JSON, oversized bodies, rate limiting, and that unexpected errors never leak details
- **Market:** prices are deterministic, bounded and actually move

GitHub Actions runs the tests and builds both React apps on every push.

## Design decisions and limitations

- **Simulated prices.** There is no market feed. Each price is a pure function of the stock and the current time, so every server instance agrees without timers or a database. The next step would be a real data provider.
- **Market orders only.** The server fills at the current price. Limit orders and market hours are not implemented.
- **Concurrency.** Conditional updates protect cash and shares. A production system would also wrap the steps of an order in a database transaction (this needs a MongoDB replica set).
- **Rate limiting is in memory,** which is right for a single instance. Several instances would need a shared store such as Redis.
- **Token storage.** The JWT is kept in `localStorage` to keep the two-app setup simple. A production system would prefer httpOnly cookies.

## Deployment notes

- Deploy `Frontend/` and `dashboard/` as static sites (for example on Vercel) and set their `REACT_APP_*` variables to the deployed URLs.
- Deploy `Backend/` to a Node host (for example Render). Set `NODE_ENV=production`, `MONGO_URL`, a 32+ character `JWT_SECRET`, `TRUST_PROXY=1`, and add your two site URLs to `CLIENT_ORIGINS`.

## Roadmap

- [ ] Real market data provider and a live price stream (WebSocket)
- [ ] Limit and stop-loss orders, market hours
- [ ] Per-stock charts
- [ ] MongoDB transactions, Redis-backed rate limiting
- [ ] Component and end-to-end tests for the React apps

## Author

Built by **Bharat**, an aspiring full-stack developer. [GitHub](https://github.com/Bharat5399)

## License

[MIT](LICENSE)
