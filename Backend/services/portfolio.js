/**
 * Pure trading maths. No database in here, so it is easy to test.
 */
const { round2 } = require("./market");

// New quantity and average cost after buying `qty` more shares at `price`.
function applyBuy(holding, qty, price) {
  const oldQty = holding ? holding.qty : 0;
  const oldAvg = holding ? holding.avg : 0;
  const newQty = oldQty + qty;
  const avg = round2((oldAvg * oldQty + price * qty) / newQty);
  return { qty: newQty, avg };
}

// Profit (or loss) locked in by selling `qty` shares bought at `avg`.
const realizedPnl = (avg, price, qty) => round2((price - avg) * qty);

// A stored holding + the current quote -> everything the dashboard shows.
function enrichHolding(holding, quote) {
  const ltp = quote ? quote.price : holding.avg;
  const invested = round2(holding.avg * holding.qty);
  const currentValue = round2(ltp * holding.qty);
  const pnl = round2(currentValue - invested);
  return {
    _id: holding._id,
    name: holding.name,
    qty: holding.qty,
    avg: holding.avg,
    ltp,
    invested,
    currentValue,
    pnl,
    pnlPercent: invested ? round2((pnl / invested) * 100) : 0,
    dayChangePercent: quote ? quote.changePercent : 0,
  };
}

function totalsOf(rows) {
  const invested = round2(rows.reduce((s, r) => s + r.invested, 0));
  const currentValue = round2(rows.reduce((s, r) => s + r.currentValue, 0));
  const pnl = round2(currentValue - invested);
  return {
    invested,
    currentValue,
    pnl,
    pnlPercent: invested ? round2((pnl / invested) * 100) : 0,
  };
}

// Start of "today" in Indian time, as a Date.
function startOfTodayIST(now = Date.now()) {
  const IST = 5.5 * 3600 * 1000;
  const DAY = 24 * 3600 * 1000;
  return new Date(Math.floor((now + IST) / DAY) * DAY - IST);
}

// Today's orders -> one row per instrument (net quantity and P&L vs LTP).
function computePositions(orders, getQuoteFn) {
  const bySymbol = new Map();
  for (const o of orders) {
    if (o.status && o.status !== "FILLED") continue; // pending or cancelled limit orders
    const p = bySymbol.get(o.name) || {
      name: o.name,
      buyQty: 0,
      buyValue: 0,
      sellQty: 0,
      sellValue: 0,
    };
    if (o.mode === "BUY") {
      p.buyQty += o.qty;
      p.buyValue += o.qty * o.price;
    } else {
      p.sellQty += o.qty;
      p.sellValue += o.qty * o.price;
    }
    bySymbol.set(o.name, p);
  }

  return [...bySymbol.values()].map((p) => {
    const quote = getQuoteFn(p.name);
    const netQty = p.buyQty - p.sellQty;
    const buyAvg = p.buyQty ? round2(p.buyValue / p.buyQty) : 0;
    const sellAvg = p.sellQty ? round2(p.sellValue / p.sellQty) : 0;
    const ltp = quote ? quote.price : buyAvg || sellAvg;
    return {
      name: p.name,
      buyQty: p.buyQty,
      sellQty: p.sellQty,
      netQty,
      buyAvg,
      sellAvg,
      ltp,
      pnl: round2(p.sellValue - p.buyValue + netQty * ltp),
    };
  });
}

module.exports = {
  applyBuy,
  realizedPnl,
  enrichHolding,
  totalsOf,
  startOfTodayIST,
  computePositions,
};
