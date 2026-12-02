const test = require("node:test");
const assert = require("node:assert/strict");
const market = require("../services/market");
const pf = require("../services/portfolio");

test("prices are deterministic and stay near the base price", () => {
  const t = Date.UTC(2026, 11, 1, 6, 0, 0);
  for (const s of market.STOCKS) {
    const a = market.priceAt(s.symbol, s.base, t);
    assert.equal(a, market.priceAt(s.symbol, s.base, t));
    assert.ok(Math.abs(a / s.base - 1) < 0.045, `${s.symbol} drifted too far`);
  }
});

test("prices actually move over time", () => {
  const t = Date.UTC(2026, 11, 1, 6, 0, 0);
  const prices = new Set(
    [0, 5, 60, 600, 3600].map((s) => market.getQuote("INFY", t + s * 1000).price),
  );
  assert.ok(prices.size >= 3);
});

test("getQuote: unknown symbol -> null, change fields are consistent", () => {
  assert.equal(market.getQuote("NOPE"), null);
  const q = market.getQuote("TCS", 1_800_000_000_000);
  assert.equal(q.change, market.round2(q.price - q.prevClose));
  assert.equal(q.isDown, q.change < 0);
});

test("applyBuy: first buy and weighted average", () => {
  assert.deepEqual(pf.applyBuy(null, 10, 100), { qty: 10, avg: 100 });
  assert.deepEqual(pf.applyBuy({ qty: 10, avg: 100 }, 10, 120), { qty: 20, avg: 110 });
  assert.deepEqual(pf.applyBuy({ qty: 3, avg: 100 }, 1, 200), { qty: 4, avg: 125 });
});

test("realizedPnl", () => {
  assert.equal(pf.realizedPnl(100, 110, 5), 50);
  assert.equal(pf.realizedPnl(100, 90, 5), -50);
});

test("enrichHolding + totalsOf", () => {
  const row = pf.enrichHolding(
    { _id: "1", name: "X", qty: 10, avg: 100 },
    { price: 110, changePercent: 1.5 },
  );
  assert.equal(row.invested, 1000);
  assert.equal(row.currentValue, 1100);
  assert.equal(row.pnl, 100);
  assert.equal(row.pnlPercent, 10);
  const fallback = pf.enrichHolding({ _id: "2", name: "Y", qty: 2, avg: 50 }, null);
  assert.equal(fallback.pnl, 0);
  const t = pf.totalsOf([row, fallback]);
  assert.deepEqual(t, { invested: 1100, currentValue: 1200, pnl: 100, pnlPercent: 9.09 });
});

test("startOfTodayIST", () => {
  // 2026-12-01 20:00 UTC is already 2026-12-02 01:30 IST
  const d = pf.startOfTodayIST(Date.UTC(2026, 11, 1, 20, 0, 0));
  assert.equal(d.toISOString(), "2026-12-01T18:30:00.000Z");
});

test("computePositions: net quantity and P&L", () => {
  const orders = [
    { name: "X", mode: "BUY", qty: 10, price: 100 },
    { name: "X", mode: "SELL", qty: 4, price: 110 },
  ];
  const [p] = pf.computePositions(orders, () => ({ price: 105 }));
  assert.equal(p.netQty, 6);
  assert.equal(p.buyAvg, 100);
  assert.equal(p.sellAvg, 110);
  assert.equal(p.pnl, 440 - 1000 + 6 * 105); // 70
});
