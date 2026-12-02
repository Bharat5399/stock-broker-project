const { OrdersModel } = require("../model/OrdersModel");
const { getQuote } = require("../services/market");
const { buy, sell, inr } = require("../services/tradeService");
const config = require("../config");
const AppError = require("../utils/AppError");

// GET /api/orders -> newest first
exports.listOrders = async (req, res) => {
  const orders = await OrdersModel.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.status(200).json(orders);
};

// POST /api/orders -> place a MARKET order (the server decides the price)
exports.placeOrder = async (req, res) => {
  const { name, qty, mode } = req.body || {};
  const orderMode = String(mode).toUpperCase();
  const quantity = Number(qty);

  if (!["BUY", "SELL"].includes(orderMode)) {
    throw new AppError("Order type must be BUY or SELL.");
  }
  const quote = typeof name === "string" ? getQuote(name.trim()) : null;
  if (!quote) throw new AppError("Unknown instrument.");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > config.MAX_ORDER_QTY) {
    throw new AppError(`Quantity must be a whole number between 1 and ${config.MAX_ORDER_QTY}.`);
  }

  const run = orderMode === "BUY" ? buy : sell;
  const { order, funds } = await run(req.userId, quote.symbol, quantity, quote.price);

  res.status(201).json({
    message: `${orderMode === "BUY" ? "Bought" : "Sold"} ${quantity} ${quote.symbol} at ${inr(quote.price)}`,
    order,
    funds,
  });
};
