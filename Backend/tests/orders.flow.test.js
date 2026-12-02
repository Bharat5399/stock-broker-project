// End-to-end test of the real app (routes, controllers, middleware, error
// handler) against an in-memory database, so `npm test` needs no MongoDB.
const { fakes } = require("./helpers/fakeDb"); // must be first: installs the fake database
const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const market = require("../services/market");
const app = require("../app"); // the real app, with all real middleware

// ---------- helpers ----------
const T0 = Date.UTC(2026, 11, 1, 6, 0, 0); // 11:30 IST
const realNow = Date.now;
let server, base;
const tokenFor = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET);
const call = async (method, url, who, body) => {
  const res = await fetch(base + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(who ? { Authorization: "Bearer " + tokenFor(who) } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};
const setTime = (t) => {
  Date.now = () => t;
};

test.before(async () => {
  fakes.UserModel.docs.push(
    { _id: "alice", funds: 100000 },
    { _id: "bob", funds: 100000 },
    { _id: "legacy" }, // an old account created before "funds" existed
  );
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => {
  Date.now = realNow;
  server.close();
});

// ---------- tests ----------
test("every trading route needs a login", async () => {
  for (const [m, u] of [
    ["GET", "/api/holdings"],
    ["GET", "/api/orders"],
    ["POST", "/api/orders"],
    ["GET", "/api/account"],
    ["GET", "/api/market/quotes"],
  ]) {
    assert.equal((await call(m, u, null)).status, 401, `${m} ${u}`);
  }
});

test("rejects bad orders", async () => {
  setTime(T0);
  const bad = [
    { name: "NOPE", qty: 1, mode: "BUY" },
    { name: "INFY", qty: 0, mode: "BUY" },
    { name: "INFY", qty: 1.5, mode: "BUY" },
    { name: "INFY", qty: 999999, mode: "BUY" },
    { name: "INFY", qty: 1, mode: "HOLD" },
  ];
  for (const b of bad)
    assert.equal((await call("POST", "/api/orders", "alice", b)).status, 400, JSON.stringify(b));
});

test("BUY takes cash and creates a holding at the server price", async () => {
  setTime(T0);
  const p1 = market.getQuote("INFY", T0).price;
  const r = await call("POST", "/api/orders", "alice", {
    name: "INFY",
    qty: 10,
    mode: "BUY",
    price: 1,
  }); // client price is ignored
  assert.equal(r.status, 201);
  assert.equal(r.body.order.price, p1);
  assert.equal(r.body.funds, market.round2(100000 - p1 * 10));
  const h = (await call("GET", "/api/holdings", "alice")).body;
  assert.equal(h.length, 1);
  assert.equal(h[0].qty, 10);
  assert.equal(h[0].avg, p1);
});

test("a second BUY at a different price averages the cost", async () => {
  const T1 = T0 + 25 * 60 * 1000;
  setTime(T1);
  const p1 = market.getQuote("INFY", T0).price;
  const p2 = market.getQuote("INFY", T1).price;
  assert.notEqual(p1, p2);
  await call("POST", "/api/orders", "alice", { name: "INFY", qty: 10, mode: "BUY" });
  const [h] = (await call("GET", "/api/holdings", "alice")).body;
  assert.equal(h.qty, 20);
  assert.equal(h.avg, market.round2((p1 * 10 + p2 * 10) / 20));
});

test("SELL returns cash, records realised P&L, and cannot oversell", async () => {
  const T2 = T0 + 50 * 60 * 1000;
  setTime(T2);
  const before = (await call("GET", "/api/account", "alice")).body.funds;
  const [h] = (await call("GET", "/api/holdings", "alice")).body;
  const p = market.getQuote("INFY", T2).price;

  const ok = await call("POST", "/api/orders", "alice", { name: "INFY", qty: 5, mode: "SELL" });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.order.pnl, market.round2((p - h.avg) * 5));
  assert.equal(ok.body.funds, market.round2(before + p * 5));

  const over = await call("POST", "/api/orders", "alice", { name: "INFY", qty: 16, mode: "SELL" });
  assert.equal(over.status, 400);
  assert.match(over.body.message, /only own 15/);

  const none = await call("POST", "/api/orders", "alice", { name: "TCS", qty: 1, mode: "SELL" });
  assert.equal(none.status, 400);
});

test("selling everything removes the holding", async () => {
  await call("POST", "/api/orders", "alice", { name: "INFY", qty: 15, mode: "SELL" });
  assert.deepEqual((await call("GET", "/api/holdings", "alice")).body, []);
});

test("insufficient funds is refused and nothing changes", async () => {
  setTime(T0);
  const before = (await call("GET", "/api/account", "bob")).body.funds;
  const r = await call("POST", "/api/orders", "bob", { name: "SGBMAY29", qty: 9000, mode: "BUY" });
  assert.equal(r.status, 400);
  assert.match(r.body.message, /Insufficient funds/);
  assert.equal((await call("GET", "/api/account", "bob")).body.funds, before);
  assert.deepEqual((await call("GET", "/api/holdings", "bob")).body, []);
});

test("users cannot see each other's data", async () => {
  setTime(T0);
  await call("POST", "/api/orders", "bob", { name: "TCS", qty: 2, mode: "BUY" });
  const alice = (await call("GET", "/api/orders", "alice")).body;
  const bob = (await call("GET", "/api/orders", "bob")).body;
  assert.ok(alice.every((o) => o.userId === "alice"));
  assert.ok(bob.length === 1 && bob[0].userId === "bob");
  assert.equal((await call("GET", "/api/holdings", "alice")).body.length, 0);
});

test("account summary adds up", async () => {
  setTime(T0 + 10 * 60 * 1000);
  const a = (await call("GET", "/api/account", "bob")).body;
  const [h] = (await call("GET", "/api/holdings", "bob")).body;
  assert.equal(a.holdingsCount, 1);
  assert.equal(a.invested, h.invested);
  assert.equal(a.currentValue, h.currentValue);
  assert.equal(a.totalEquity, market.round2(a.funds + a.currentValue));
});

test("positions show today's net activity", async () => {
  setTime(T0 + 10 * 60 * 1000);
  const pos = (await call("GET", "/api/positions", "bob")).body;
  assert.equal(pos.length, 1);
  assert.equal(pos[0].name, "TCS");
  assert.equal(pos[0].netQty, 2);
});

test("older accounts get the starting balance on first use", async () => {
  setTime(T0);
  assert.equal((await call("GET", "/api/account", "legacy")).body.funds, 100000);
});

test("add funds validates and works", async () => {
  assert.equal((await call("POST", "/api/account/funds", "alice", { amount: 5 })).status, 400);
  const before = (await call("GET", "/api/account", "alice")).body.funds;
  const r = await call("POST", "/api/account/funds", "alice", { amount: 10000 });
  assert.equal(r.status, 200);
  assert.equal(r.body.funds, market.round2(before + 10000));
});
