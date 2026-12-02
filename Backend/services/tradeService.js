/**
 * The trading engine: buying and selling.
 * Controllers call these; they know nothing about HTTP.
 *
 * Safety rules:
 *  - cash and shares are changed with *conditional* database updates, so two
 *    orders at the same moment can never overspend or oversell
 *  - if a later step fails, the earlier step is undone
 * (A production system would wrap this in a database transaction.)
 */
const { OrdersModel } = require("../model/OrdersModel");
const { HoldingsModel } = require("../model/HoldingsModel");
const { UserModel } = require("../model/UserModel");
const { round2 } = require("./market");
const { applyBuy, realizedPnl } = require("./portfolio");
const { ensureFunds } = require("./funds");
const AppError = require("../utils/AppError");

const inr = (n) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

// Add shares to a holding and recalculate the average cost.
// Compare-and-set: if another order changed the holding meanwhile, retry.
async function addToHolding(userId, name, qty, price) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await HoldingsModel.findOne({ userId, name });

    if (!existing) {
      try {
        await HoldingsModel.create({ userId, name, qty, avg: price });
        return;
      } catch (error) {
        if (error.code === 11000) continue; // created by a parallel order, retry
        throw error;
      }
    }

    const next = applyBuy(existing, qty, price);
    const updated = await HoldingsModel.findOneAndUpdate(
      { _id: existing._id, qty: existing.qty, avg: existing.avg },
      { $set: next },
      { new: true },
    );
    if (updated) return;
  }
  throw new AppError("The market is busy, please try again.", 409);
}

// Take cash from the user, but only if they have enough. One conditional
// update, so two orders at the same moment can never overspend.
async function takeCash(userId, amount) {
  const user = await UserModel.findOneAndUpdate(
    { _id: userId, funds: { $gte: amount } },
    { $inc: { funds: -amount } },
    { new: true },
  );
  if (!user) {
    const current = await UserModel.findById(userId);
    throw new AppError(
      `Insufficient funds. You need ${inr(amount)} but have ${inr(round2(current?.funds ?? 0))}.`,
    );
  }
  return user;
}

const giveCash = (userId, amount) =>
  UserModel.findOneAndUpdate({ _id: userId }, { $inc: { funds: amount } }, { new: true });

// Remove shares from a holding, but only if the user owns enough (same idea
// as takeCash, so two orders can never oversell). Returns the holding as it
// was before, so the caller knows the average cost.
async function takeShares(userId, name, qty) {
  const holding = await HoldingsModel.findOne({ userId, name });
  const owned = holding ? holding.qty : 0;
  if (owned < qty) {
    throw new AppError(
      owned === 0
        ? `You don't own any ${name} to sell.`
        : `You only own ${owned} share${owned === 1 ? "" : "s"} of ${name}.`,
    );
  }

  const before = await HoldingsModel.findOneAndUpdate(
    { _id: holding._id, qty: { $gte: qty } },
    { $inc: { qty: -qty } },
    { new: false },
  );
  if (!before) throw new AppError("Your holdings changed, please try again.", 409);
  return before;
}

async function buy(userId, name, qty, price) {
  const cost = round2(price * qty);
  await ensureFunds(userId);

  // Take the money first (impossible to overspend, even in parallel).
  const debited = await takeCash(userId, cost);

  try {
    await addToHolding(userId, name, qty, price);
  } catch (error) {
    await giveCash(userId, cost); // refund
    throw error;
  }

  const order = await OrdersModel.create({ userId, name, qty, price, mode: "BUY", total: cost });
  return { order, funds: round2(debited.funds) };
}

async function sell(userId, name, qty, price) {
  const proceeds = round2(price * qty);
  await ensureFunds(userId);

  // Remove the shares first (impossible to oversell).
  const before = await takeShares(userId, name, qty);

  let credited;
  try {
    credited = await giveCash(userId, proceeds);
  } catch (error) {
    await HoldingsModel.updateOne({ _id: before._id }, { $inc: { qty } }); // put shares back
    throw error;
  }

  if (before.qty === qty) {
    await HoldingsModel.deleteOne({ _id: before._id, qty: 0 }); // sold everything
  }

  const order = await OrdersModel.create({
    userId,
    name,
    qty,
    price,
    mode: "SELL",
    total: proceeds,
    pnl: realizedPnl(before.avg, price, qty),
  });
  return { order, funds: round2(credited.funds) };
}

module.exports = { buy, sell, inr, takeCash, giveCash, takeShares, addToHolding };
