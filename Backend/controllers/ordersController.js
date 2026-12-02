const { OrdersModel } = require("../model/OrdersModel");
const { getQuote } = require("../services/market");
const { buy, sell, inr } = require("../services/tradeService");
const { placeLimitOrder, cancelLimitOrder } = require("../services/limitOrders");
const { round2 } = require("../services/market");
const config = require("../config");
const AppError = require("../utils/AppError");

// GET /api/orders -> newest first
exports.listOrders = async (req, res) => {
  const orders = await OrdersModel.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.status(200).json(orders);
};

// POST /api/orders -> place a MARKET order (filled now, at the server price)
// or a LIMIT order (waits until the price reaches the limit)
exports.placeOrder = async (req, res) => {
  const { name, qty, mode, type = "MARKET", limitPrice } = req.body || {};
  const orderMode = String(mode).toUpperCase();
  const orderType = String(type).toUpperCase();
  const quantity = Number(qty);

  if (!["BUY", "SELL"].includes(orderMode)) {
    throw new AppError("Order type must be BUY or SELL.");
  }
  if (!["MARKET", "LIMIT"].includes(orderType)) {
    throw new AppError("Order must be MARKET or LIMIT.");
  }
  const quote = typeof name === "string" ? getQuote(name.trim()) : null;
  if (!quote) throw new AppError("Unknown instrument.");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > config.MAX_ORDER_QTY) {
    throw new AppError(`Quantity must be a whole number between 1 and ${config.MAX_ORDER_QTY}.`);
  }

  if (orderType === "LIMIT") {
    const limit = round2(Number(limitPrice));
    const low = round2(quote.price * (1 - config.LIMIT_PRICE_BAND));
    const high = round2(quote.price * (1 + config.LIMIT_PRICE_BAND));
    if (!Number.isFinite(limit) || limit < low || limit > high) {
      throw new AppError(`Limit price must be between ${inr(low)} and ${inr(high)}.`);
    }

    const { order, funds } = await placeLimitOrder(
      req.userId,
      quote.symbol,
      orderMode,
      quantity,
      limit,
    );
    return res.status(201).json({
      message: `Limit ${orderMode} for ${quantity} ${quote.symbol} at ${inr(limit)} is pending`,
      order,
      funds,
    });
  }

  const run = orderMode === "BUY" ? buy : sell;
  const { order, funds } = await run(req.userId, quote.symbol, quantity, quote.price);

  res.status(201).json({
    message: `${orderMode === "BUY" ? "Bought" : "Sold"} ${quantity} ${quote.symbol} at ${inr(quote.price)}`,
    order,
    funds,
  });
};

// POST /api/orders/:id/cancel -> cancel a pending limit order
exports.cancelOrder = async (req, res) => {
  const order = await cancelLimitOrder(req.userId, req.params.id);
  res.status(200).json({ message: "Order cancelled", order });
};
