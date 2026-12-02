// How many prices we keep per stock. The watchlist polls every 3 seconds,
// so 40 points is about the last 2 minutes.
export const MAX_POINTS = 40;

// Adds the newest price of every stock to its history and keeps only the
// last `maxPoints`. Returns a new object, so React sees the change.
export function addToHistory(history, quotes, time, maxPoints = MAX_POINTS) {
  const next = {};
  for (const quote of quotes) {
    const old = history[quote.symbol] || [];
    next[quote.symbol] = [...old, { time, price: quote.price }].slice(-maxPoints);
  }
  return next;
}
