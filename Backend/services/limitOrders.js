/**
 * Limit orders: "buy only at this price or lower" / "sell only at this
 * price or higher".
 *
 * When the order is placed we reserve what it needs (cash for a BUY, shares
 * for a SELL) with the same conditional updates as market orders. The order
 * then waits as PENDING until the matcher sees the price cross the limit.
 *
 * Every status change is a conditional update on { status: "PENDING" }, so an
 * order can only be filled or cancelled once, even if two of these run at the
 * same moment.
 */
const { OrdersModel } = require("../model/OrdersModel");
const { HoldingsModel } = require("../model/HoldingsModel");
const { UserModel } = require("../model/UserModel");
const { getQuote, round2 } = require("./market");
const { realizedPnl } = require("./portfolio");
const { ensureFunds } = require("./funds");
const { takeCash, giveCash, takeShares, addToHolding } = require("./tradeService");
const AppError = require("../utils/AppError");

async function placeLimitOrder(userId, name, mode, qty, limitPrice) {
  await ensureFunds(userId);
  const fields = { userId, name, qty, mode, type: "LIMIT", status: "PENDING", limitPrice };

  if (mode === "BUY") {
    const reserved = round2(limitPrice * qty);
    const user = await takeCash(userId, reserved);
    try {
      const order = await OrdersModel.create(fields);
      return { order, funds: round2(user.funds) };
    } catch (error) {
      await giveCash(userId, reserved); // undo the reservation
      throw error;
    }
  }

  const before = await takeShares(userId, name, qty);
  try {
    const order = await OrdersModel.create({ ...fields, costAvg: before.avg });
    const user = await UserModel.findById(userId);
    return { order, funds: round2(user.funds) };
  } catch (error) {
    await HoldingsModel.updateOne({ _id: before._id }, { $inc: { qty } }); // put shares back
    throw error;
  }
}

// Fill one pending order at `price`. Returns false if someone else already
// filled or cancelled it.
async function fillOrder(order, price) {
  const total = round2(price * order.qty);
  const update = { status: "FILLED", price, total };
  if (order.mode === "SELL") update.pnl = realizedPnl(order.costAvg, price, order.qty);

  const claimed = await OrdersModel.findOneAndUpdate(
    { _id: order._id, status: "PENDING" },
    { $set: update },
    { new: true },
  );
  if (!claimed) return false;

  try {
    if (order.mode === "BUY") {
      await addToHolding(order.userId, order.name, order.qty, price);
    } else {
      await giveCash(order.userId, total);
    }
  } catch (error) {
    await OrdersModel.updateOne({ _id: order._id }, { $set: { status: "PENDING" } }); // try again later
    throw error;
  }

  // A BUY reserved qty x limit, but filled at the same or a lower price.
  if (order.mode === "BUY") {
    const refund = round2(order.limitPrice * order.qty - total);
    if (refund > 0) await giveCash(order.userId, refund);
  }
  return true;
}

// Check every pending order against the current price. Returns how many were filled.
async function matchPendingOrders(now = Date.now()) {
  const pending = await OrdersModel.find({ status: "PENDING" });
  let filled = 0;

  for (const order of pending) {
    const quote = getQuote(order.name, now);
    if (!quote) continue;

    const crossed =
      order.mode === "BUY" ? quote.price <= order.limitPrice : quote.price >= order.limitPrice;
    if (!crossed) continue;

    try {
      if (await fillOrder(order, quote.price)) filled++;
    } catch (error) {
      console.error(`Could not fill order ${order._id}:`, error.message);
    }
  }
  return filled;
}

async function cancelLimitOrder(userId, orderId) {
  const order = await OrdersModel.findOneAndUpdate(
    { _id: orderId, userId, status: "PENDING" },
    { $set: { status: "CANCELLED" } },
    { new: true },
  );
  if (!order) throw new AppError("No pending order found.", 404);

  // Give back whatever was reserved.
  if (order.mode === "BUY") {
    await giveCash(userId, round2(order.limitPrice * order.qty));
  } else {
    await addToHolding(userId, order.name, order.qty, order.costAvg);
  }
  return order;
}

module.exports = { placeLimitOrder, fillOrder, matchPendingOrders, cancelLimitOrder };
