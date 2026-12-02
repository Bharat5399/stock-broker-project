// Limit orders: validation, reserving cash/shares, filling when the price
// crosses the limit, cancelling, and never filling the same order twice.
const { fakes } = require("./helpers/fakeDb"); // must be first: installs the fake database
const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const market = require("../services/market");
const { matchPendingOrders } = require("../services/limitOrders");
const app = require("../app");

const T0 = Date.UTC(2026, 11, 1, 6, 0, 0);
const realNow = Date.now;
let server, base;

const tokenFor = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET);
const call = async (method, url, who, body) => {
  const res = await fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + tokenFor(who) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};
const setTime = (t) => {
  Date.now = () => t;
};
const price = (symbol, t) => market.getQuote(symbol, t).price;
const funds = (id) => fakes.UserModel.docs.find((u) => u._id === id).funds;
const holding = (id, name) =>
  fakes.HoldingsModel.docs.find((h) => h.userId === id && h.name === name);

// First moment after `from` when `check(price)` is true (prices move every 5 seconds).
function findTime(symbol, from, check) {
  for (let t = from; t < from + 6 * 3600 * 1000; t += 5000) {
    if (check(price(symbol, t))) return t;
  }
  throw new Error("price never got there");
}

test.before(() => {
  fakes.UserModel.docs.push(
    { _id: "carol", funds: 100000 },
    { _id: "dave", funds: 100000 },
    { _id: "erin", funds: 100000 },
  );
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => {
  Date.now = realNow;
  server.close();
});

test("rejects bad limit orders", async () => {
  setTime(T0);
  const p = price("INFY", T0);
  const bad = [
    { name: "INFY", qty: 1, mode: "BUY", type: "STOP", limitPrice: p },
    { name: "INFY", qty: 1, mode: "BUY", type: "LIMIT" }, // no limit price
    { name: "INFY", qty: 1, mode: "BUY", type: "LIMIT", limitPrice: "abc" },
    { name: "INFY", qty: 1, mode: "BUY", type: "LIMIT", limitPrice: -5 },
    { name: "INFY", qty: 1, mode: "BUY", type: "LIMIT", limitPrice: p * 0.5 }, // too far away
    { name: "INFY", qty: 1, mode: "BUY", type: "LIMIT", limitPrice: p * 1.5 },
  ];
  for (const b of bad) {
    assert.equal((await call("POST", "/api/orders", "carol", b)).status, 400, JSON.stringify(b));
  }
  assert.equal(funds("carol"), 100000);
});

test("limit BUY reserves cash, waits, then fills at the market price", async () => {
  setTime(T0);
  const limit = market.round2(price("INFY", T0) * 0.99);
  const r = await call("POST", "/api/orders", "carol", {
    name: "INFY",
    qty: 10,
    mode: "BUY",
    type: "LIMIT",
    limitPrice: limit,
  });
  assert.equal(r.status, 201);
  assert.equal(r.body.order.status, "PENDING");
  assert.equal(r.body.funds, market.round2(100000 - limit * 10));
  assert.equal(holding("carol", "INFY"), undefined);

  // Price still above the limit: nothing happens.
  assert.equal(await matchPendingOrders(T0), 0);

  // Price drops to the limit or below: filled at that lower price.
  const t = findTime("INFY", T0, (p) => p <= limit);
  const fillPrice = price("INFY", t);
  assert.equal(await matchPendingOrders(t), 1);

  const order = fakes.OrdersModel.docs.find((o) => o._id === r.body.order._id);
  assert.equal(order.status, "FILLED");
  assert.equal(order.price, fillPrice);
  assert.equal(holding("carol", "INFY").qty, 10);
  assert.equal(holding("carol", "INFY").avg, fillPrice);
  // Only the real cost is kept; the rest of the reservation comes back.
  assert.equal(funds("carol"), market.round2(100000 - fillPrice * 10));
});

test("limit SELL reserves shares, then fills and records P&L", async () => {
  setTime(T0);
  await call("POST", "/api/orders", "dave", { name: "TCS", qty: 5, mode: "BUY" });
  const avg = holding("dave", "TCS").avg;
  const cashAfterBuy = funds("dave");

  const limit = market.round2(price("TCS", T0) * 1.01);
  const r = await call("POST", "/api/orders", "dave", {
    name: "TCS",
    qty: 5,
    mode: "SELL",
    type: "LIMIT",
    limitPrice: limit,
  });
  assert.equal(r.status, 201);
  assert.equal(holding("dave", "TCS").qty, 0); // reserved, so it cannot be sold twice

  const oversell = await call("POST", "/api/orders", "dave", { name: "TCS", qty: 1, mode: "SELL" });
  assert.equal(oversell.status, 400);

  const t = findTime("TCS", T0, (p) => p >= limit);
  const fillPrice = price("TCS", t);
  assert.equal(await matchPendingOrders(t), 1);

  const order = fakes.OrdersModel.docs.find((o) => o._id === r.body.order._id);
  assert.equal(order.status, "FILLED");
  assert.equal(order.pnl, market.round2((fillPrice - avg) * 5));
  assert.equal(funds("dave"), market.round2(cashAfterBuy + fillPrice * 5));
});

test("cancelling gives back the reserved cash or shares, only once", async () => {
  setTime(T0);
  const p = price("WIPRO", T0);
  await call("POST", "/api/orders", "erin", { name: "WIPRO", qty: 4, mode: "BUY" });
  const cash = funds("erin");

  const buy = await call("POST", "/api/orders", "erin", {
    name: "WIPRO",
    qty: 10,
    mode: "BUY",
    type: "LIMIT",
    limitPrice: market.round2(p * 0.85),
  });
  const sell = await call("POST", "/api/orders", "erin", {
    name: "WIPRO",
    qty: 4,
    mode: "SELL",
    type: "LIMIT",
    limitPrice: market.round2(p * 1.15),
  });
  assert.equal(holding("erin", "WIPRO").qty, 0);

  // Someone else cannot cancel Erin's order.
  assert.equal(
    (await call("POST", `/api/orders/${buy.body.order._id}/cancel`, "dave")).status,
    404,
  );

  assert.equal(
    (await call("POST", `/api/orders/${buy.body.order._id}/cancel`, "erin")).status,
    200,
  );
  assert.equal(
    (await call("POST", `/api/orders/${sell.body.order._id}/cancel`, "erin")).status,
    200,
  );
  assert.equal(funds("erin"), cash);
  assert.equal(holding("erin", "WIPRO").qty, 4);

  // Second cancel does nothing.
  assert.equal(
    (await call("POST", `/api/orders/${buy.body.order._id}/cancel`, "erin")).status,
    404,
  );
  assert.equal(funds("erin"), cash);
});

test("two matcher runs at the same moment fill an order only once", async () => {
  setTime(T0);
  const limit = market.round2(price("ITC", T0) * 0.99);
  await call("POST", "/api/orders", "erin", {
    name: "ITC",
    qty: 3,
    mode: "BUY",
    type: "LIMIT",
    limitPrice: limit,
  });

  const t = findTime("ITC", T0, (p) => p <= limit);
  const [a, b] = await Promise.all([matchPendingOrders(t), matchPendingOrders(t)]);
  assert.equal(a + b, 1);
  assert.equal(holding("erin", "ITC").qty, 3);
});

test("a limit BUY needs enough cash to reserve", async () => {
  setTime(T0);
  const p = price("SGBMAY29", T0);
  const r = await call("POST", "/api/orders", "carol", {
    name: "SGBMAY29",
    qty: 9000,
    mode: "BUY",
    type: "LIMIT",
    limitPrice: p,
  });
  assert.equal(r.status, 400);
  assert.match(r.body.message, /Insufficient funds/);
});
