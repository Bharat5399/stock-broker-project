import { addToHistory } from "./priceHistory";

test("adds the newest price of each stock", () => {
  const history = addToHistory({}, [{ symbol: "INFY", price: 100 }], "10:00:00");
  expect(history).toEqual({ INFY: [{ time: "10:00:00", price: 100 }] });
});

test("keeps only the last few prices and does not change the old object", () => {
  let history = {};
  for (let i = 1; i <= 5; i++) {
    history = addToHistory(history, [{ symbol: "TCS", price: i }], `t${i}`, 3);
  }
  expect(history.TCS.map((p) => p.price)).toEqual([3, 4, 5]);

  const before = history;
  const after = addToHistory(before, [{ symbol: "TCS", price: 6 }], "t6", 3);
  expect(after).not.toBe(before);
  expect(before.TCS.map((p) => p.price)).toEqual([3, 4, 5]);
});
