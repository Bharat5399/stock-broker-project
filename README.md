<p align="center">
  <img src="branding/logo-full.svg" alt="Axovest" width="280">
</p>

<h3 align="center">Invest with purpose.</h3>

<p align="center">
  A full-stack stock trading platform: secure accounts, a live-updating watchlist,
  market and limit orders, and a portfolio with real P&amp;L, built with React, Node.js, Express and MongoDB.
</p>

<p align="center">
  <a href="https://github.com/Bharat5399/stock-broker-project/actions/workflows/ci.yml"><img src="https://github.com/Bharat5399/stock-broker-project/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A520-339933?logo=node.js&logoColor=white" alt="Node 20+">
  <img src="https://img.shields.io/badge/react-18-61DAFB?logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/mongodb-atlas-47A248?logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/tests-54%20passing-10B981" alt="54 tests">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT">
</p>

> **Demo project.** Axovest is a learning and portfolio project. It is not a real broker, it does not connect to real markets, and it cannot hold or move real money. Prices are simulated and all cash is virtual.

**Live demo:** _coming soon_ · **Dashboard:** _coming soon_ · **API docs:** _coming soon_ (`<api-url>/api-docs`)

> The API runs on a free host that sleeps when idle, so the first request can take up to a minute. The app shows a "server is waking up" message while it starts.

## Why this project

I wanted to build something closer to a real product than a to-do app. A trading platform forces the hard parts of full-stack work into the open: authentication, per-user data, money that must never go wrong, concurrent requests, and a UI that updates live. Every rule that touches money is enforced on the server and covered by tests.

## Screenshots

| Dashboard with a price chart | Placing a limit order |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Order](docs/screenshots/order.png) |
| **Holdings and P&L** | **Orders, with a pending limit order** |
| ![Holdings](docs/screenshots/holdings.png) | ![Orders](docs/screenshots/orders.png) |
| **API docs (Swagger UI)** | |
| ![API docs](docs/screenshots/api-docs.png) | |

## Features

**Accounts and security**
- Sign up and log in with email and password. Passwords are hashed with bcrypt and sessions use signed, expiring JWT tokens.
- Every user sees only their own holdings, positions and orders. The server checks the token on every request.
- Rate limiting on login (10 failures per 15 minutes) and registration, security headers, request size limits and a central error handler that never leaks internals.

**Trading**
- Every account starts with ₹1,00,000 in virtual cash.
- **Buy** checks your funds, takes the cash and creates or updates the holding with a weighted average cost.
- **Sell** cannot exceed what you own, returns the cash and records the realised profit or loss.
- **Market orders** fill straight away. The server decides the price, so the browser can never choose its own.
- **Limit orders** ("buy at this price or lower", "sell at this price or higher") reserve the cash or shares when they are placed and stay pending. The server checks them every 3 seconds and fills them when the price crosses the limit. Pending orders can be cancelled, which gives back what was reserved. The limit price must be within 20% of the current price.
- Cash and share changes use conditional database updates, so two orders at the same moment cannot overspend or oversell. If a step fails, the previous step is undone. A limit order can only be filled or cancelled once, even if both happen at the same moment.

**Dashboard**
- Watchlist with simulated live prices (refreshes every 3 seconds) and one-click Buy and Sell.
- A price chart for any stock in the watchlist, built from the last 40 prices (about 2 minutes).
- Order history with order type and status, and a Cancel button for pending limit orders.
- Holdings with live LTP, current value, P&L and day change. Totals are calculated, never typed in.
- Positions (today's trading), full order history with realised P&L, and a Funds page with cash, invested value, total equity and P&L.
- NIFTY 50 and SENSEX tickers (simulated).

**API documentation**
- Swagger UI at `/api-docs` (raw OpenAPI spec at `/api-docs.json`), written by hand in `Backend/docs/openapi.yaml`.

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
    D->>A: POST /api/orders {name, qty, mode, type} + token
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

A **limit** order takes the same first steps (take the cash, or remove the shares) but stops there and saves the order as `PENDING`. Every 3 seconds the matcher (`Backend/services/limitOrders.js`) checks pending orders. When the price crosses the limit, it claims the order with a conditional update on `status: "PENDING"`, then adds the shares (BUY) or the cash (SELL). A BUY gets back the difference between the limit and the actual price.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Bootstrap, Axios |
| Dashboard | React 18, React Router, Material UI icons, Chart.js, Axios |
| API | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |
| API docs | OpenAPI 3, Swagger UI (swagger-ui-express) |
| Testing | Node's built-in test runner (API), Jest and React Testing Library (React apps) |
| Code quality | ESLint and Prettier (API) |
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
cd Backend   && npm install && npm run dev     # API        http://localhost:3002  (docs at /api-docs)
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
| POST | `/api/orders` 🔒 | Place an order `{ name, qty, mode: "BUY" \| "SELL", type: "MARKET" \| "LIMIT", limitPrice }` |
| POST | `/api/orders/:id/cancel` 🔒 | Cancel a pending limit order |
| GET | `/api/account` 🔒 | Cash, invested, equity, realised and unrealised P&L |
| POST | `/api/account/funds` 🔒 | Add virtual cash `{ amount }` |
| GET | `/api-docs` | Swagger UI with the full API reference |

## Project structure

```
Backend/
├── index.js              start-up: connect to MongoDB, listen, shut down cleanly
├── app.js                builds the Express app (no side effects, easy to test)
├── config/               environment, CORS origins, trading limits
├── routes/               URL -> controller mapping
├── controllers/          request handling (auth, orders, portfolio, account, market)
├── services/             business logic: trading engine, limit orders, portfolio maths, market simulation
├── middleware/           auth, rate limiting, security headers, error handling, logging
├── model/ + schemas/     Mongoose models
├── docs/                 openapi.yaml (served at /api-docs)
├── utils/                AppError
└── tests/                43 tests + an in-memory database helper
Frontend/                 landing site (React)
dashboard/                trading dashboard (React)
branding/                 logo files and brand guide
.github/workflows/        CI
```

## Testing

```bash
cd Backend   && npm test        # 43 API tests
cd Frontend  && npm test        # 4 React tests
cd dashboard && npm test        # 7 React tests
cd Backend   && npm run lint && npm run format:check
```

**API: 43 tests**, no database needed (the tests run the real app against a small in-memory stand-in for MongoDB). They cover:

- **Trading:** buying, weighted average cost, selling, realised P&L, overselling, insufficient funds, and funds cannot go negative
- **Limit orders:** validation, reserving cash and shares, filling when the price crosses, refunds, cancelling (only your own, only once), and two matchers running at once fill an order only once
- **Isolation:** one user can never see another user's data
- **Auth:** validation, bcrypt hashing, duplicate emails, identical errors for unknown user and wrong password, token checks
- **Security:** headers, malformed JSON, oversized bodies, rate limiting, and that unexpected errors never leak details
- **Market:** prices are deterministic, bounded and actually move
- **API docs:** the docs page loads and every documented route exists in the app

**React: 11 tests** with Jest and React Testing Library:

- **Login form:** sends the right request, shows server errors, disables the button while waiting, shows the "server is waking up" message
- **Buy window:** shows the live price, places market and limit orders, blocks a bad quantity, shows server errors
- **Price history helper** for the chart

GitHub Actions runs lint, the format check and the API tests, then the React tests and builds of both apps, on every push to `main` and every pull request.

## Design decisions and limitations

- **Simulated prices.** There is no market feed. Each price is a pure function of the stock and the current time, so every server instance agrees without timers or a database. The next step would be a real data provider.
- **Limit orders are checked every 3 seconds** by a timer inside the API process. A fill uses the price at that moment, not the exact moment the limit was crossed. If the free host is asleep, nothing is matched until it wakes up. Running several API instances is safe (an order can only be claimed once) but each would run its own matcher; a production system would use one job queue. Stop-loss orders and market hours are not implemented.
- **Reserved cash is not shown separately.** A pending limit BUY simply lowers the available cash.
- **Tests use an in-memory stand-in for MongoDB.** They test the app's logic and the conditional-update approach, but not MongoDB itself. Tests against a real database would be the next step.
- **Price charts only remember what the browser has seen.** The history lives in React state, so it starts empty after a page refresh.
- **Concurrency.** Conditional updates protect cash and shares. A production system would also wrap the steps of an order in a database transaction (this needs a MongoDB replica set).
- **Rate limiting is in memory,** which is right for a single instance. Several instances would need a shared store such as Redis.
- **Token storage.** The JWT is kept in `localStorage` to keep the two-app setup simple. A production system would prefer httpOnly cookies.

## Deployment notes

- Deploy `Frontend/` and `dashboard/` as static sites (for example on Vercel) and set their `REACT_APP_*` variables to the deployed URLs.
- Deploy `Backend/` to a Node host (for example Render). Set `NODE_ENV=production`, `MONGO_URL`, a 32+ character `JWT_SECRET`, `TRUST_PROXY=1`, and add your two site URLs to `CLIENT_ORIGINS`.

## Roadmap

- [ ] Real market data provider and a live price stream (WebSocket)
- [x] Limit orders
- [ ] Stop-loss orders, market hours
- [x] Per-stock charts (from prices seen in the browser)
- [ ] Price history stored on the server
- [ ] MongoDB transactions, Redis-backed rate limiting
- [x] Component tests for the React apps
- [ ] End-to-end tests, and API tests against a real MongoDB

## Author

Built by **Bharat**, an aspiring full-stack developer. [GitHub](https://github.com/Bharat5399)

## License

[MIT](LICENSE)
