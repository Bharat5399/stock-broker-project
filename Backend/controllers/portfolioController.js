const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { getQuote } = require("../services/market");
const { enrichHolding, startOfTodayIST, computePositions } = require("../services/portfolio");

// GET /api/holdings -> holdings with live price and P&L
exports.getHoldings = async (req, res) => {
  const holdings = await HoldingsModel.find({ userId: req.userId });
  const rows = holdings
    .filter((h) => h.qty > 0)
    .map((h) => enrichHolding(h, getQuote(h.name)));
  res.status(200).json(rows);
};

// GET /api/positions -> today's trading activity per instrument
exports.getPositions = async (req, res) => {
  const orders = await OrdersModel.find({
    userId: req.userId,
    createdAt: { $gte: startOfTodayIST() },
  });
  res.status(200).json(computePositions(orders, getQuote));
};
