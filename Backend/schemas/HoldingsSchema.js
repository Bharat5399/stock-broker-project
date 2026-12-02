const { Schema } = require("mongoose");

// One document per (user, stock). Everything else (LTP, P&L, ...) is
// calculated when it is requested, so it can never go out of date.
const HoldingsSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 0 },
    avg: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

HoldingsSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = { HoldingsSchema };
