const { UserModel } = require("../model/UserModel");
const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { getQuote, round2 } = require("../services/market");
const { enrichHolding, totalsOf } = require("../services/portfolio");
const { ensureFunds, START_FUNDS } = require("../services/funds");
const config = require("../config");
const AppError = require("../utils/AppError");

// GET /api/account -> cash, portfolio value and P&L in one call
exports.getAccount = async (req, res) => {
  await ensureFunds(req.userId);
  const [user, holdings, sells] = await Promise.all([
    UserModel.findById(req.userId),
    HoldingsModel.find({ userId: req.userId }),
    OrdersModel.find({ userId: req.userId, mode: "SELL" }),
  ]);
  if (!user) throw new AppError("Account not found.", 401);

  const rows = holdings.filter((h) => h.qty > 0).map((h) => enrichHolding(h, getQuote(h.name)));
  const totals = totalsOf(rows);
  const funds = round2(user.funds ?? START_FUNDS);

  res.status(200).json({
    funds,
    holdingsCount: rows.length,
    invested: totals.invested,
    currentValue: totals.currentValue,
    unrealizedPnl: totals.pnl,
    unrealizedPnlPercent: totals.pnlPercent,
    realizedPnl: round2(sells.reduce((s, o) => s + (o.pnl || 0), 0)),
    totalEquity: round2(funds + totals.currentValue),
    startingFunds: START_FUNDS,
  });
};

// POST /api/account/funds -> add virtual cash (demo only)
exports.addFunds = async (req, res) => {
  const amount = Number((req.body || {}).amount);
  if (!Number.isInteger(amount) || amount < 100 || amount > config.MAX_TOP_UP) {
    throw new AppError("Enter a whole amount between ₹100 and ₹5,00,000.");
  }
  await ensureFunds(req.userId);
  const user = await UserModel.findOneAndUpdate(
    { _id: req.userId, funds: { $lte: config.MAX_TOTAL_FUNDS - amount } },
    { $inc: { funds: amount } },
    { new: true },
  );
  if (!user) throw new AppError("Balance limit reached for this demo account.");
  res.status(200).json({ message: "Funds added", funds: round2(user.funds) });
};
