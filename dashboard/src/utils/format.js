// 29875.5 -> "29,875.50"  (Indian digit grouping)
export const formatMoney = (value) =>
  Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// 1.234 -> "+1.23%"
export const formatPercent = (value) =>
  `${Number(value) > 0 ? "+" : ""}${Number(value).toFixed(2)}%`;

// Class names already used in the dashboard CSS
export const pnlClass = (value) => (Number(value) >= 0 ? "profit" : "loss");
