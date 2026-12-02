/**
 * Simulated market data.
 *
 * There is no real exchange feed here. Each stock has a base price (its
 * "previous close") and the live price moves smoothly around it over time.
 * The price is a pure function of (symbol, time), so every server instance
 * returns the same price at the same moment, and no timers or database are
 * needed.
 */

const STOCKS = [
  { symbol: "INFY", base: 1555.45 },
  { symbol: "TCS", base: 3194.8 },
  { symbol: "WIPRO", base: 577.75 },
  { symbol: "KPITTECH", base: 266.45 },
  { symbol: "RELIANCE", base: 2112.4 },
  { symbol: "HDFCBANK", base: 1522.35 },
  { symbol: "SBIN", base: 430.2 },
  { symbol: "ITC", base: 207.9 },
  { symbol: "ONGC", base: 116.8 },
  { symbol: "BHARTIARTL", base: 541.15 },
  { symbol: "HUL", base: 2417.4 },
  { symbol: "HINDUNILVR", base: 2417.4 },
  { symbol: "M&M", base: 779.8 },
  { symbol: "TATAPOWER", base: 124.15 },
  { symbol: "QUICKHEAL", base: 308.55 },
  { symbol: "EVEREADY", base: 312.35 },
  { symbol: "JUBLFOOD", base: 3082.65 },
  { symbol: "SGBMAY29", base: 4719 },
];

const INDICES = [
  { symbol: "NIFTY 50", base: 22450.35 },
  { symbol: "SENSEX", base: 73850.5 },
];

const STEP_MS = 5000; // how often the "random" part changes

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Deterministic pseudo-random number in [0, 1) for (seed, n)
function rand01(seed, n) {
  let x = (seed ^ Math.imul(n, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

function priceAt(symbol, base, now = Date.now()) {
  const seed = hash(symbol);
  const phase = ((seed % 1000) / 1000) * 2 * Math.PI;

  // slow waves: the "trend" of the day (about +/-3.7% at most)
  const slow =
    Math.sin(now / 2_400_000 + phase) * 0.025 +
    Math.sin(now / 420_000 + phase * 2) * 0.012;

  // small tick-to-tick noise, smoothly blended between steps (+/-0.3%)
  const bucket = Math.floor(now / STEP_MS);
  const frac = (now % STEP_MS) / STEP_MS;
  const n0 = rand01(seed, bucket) - 0.5;
  const n1 = rand01(seed, bucket + 1) - 0.5;
  const noise = (n0 + (n1 - n0) * frac) * 0.006;

  return round2(base * (1 + slow + noise));
}

function buildQuote({ symbol, base }, now) {
  const price = priceAt(symbol, base, now);
  const change = round2(price - base);
  const changePercent = round2((change / base) * 100);
  return {
    symbol,
    price,
    prevClose: base,
    change,
    changePercent,
    isDown: change < 0,
  };
}

const BY_SYMBOL = new Map(STOCKS.map((s) => [s.symbol, s]));

const isKnownSymbol = (symbol) => BY_SYMBOL.has(symbol);

function getQuote(symbol, now = Date.now()) {
  const stock = BY_SYMBOL.get(symbol);
  return stock ? buildQuote(stock, now) : null;
}

const getQuotes = (now = Date.now()) => STOCKS.map((s) => buildQuote(s, now));
const getIndices = (now = Date.now()) => INDICES.map((s) => buildQuote(s, now));

module.exports = {
  STOCKS,
  priceAt,
  isKnownSymbol,
  getQuote,
  getQuotes,
  getIndices,
  round2,
};
