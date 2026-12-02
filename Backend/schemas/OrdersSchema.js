const { Schema } = require("mongoose");

const OrdersSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 1 },
    mode: { type: String, required: true, enum: ["BUY", "SELL"] },
    type: { type: String, enum: ["MARKET", "LIMIT"], default: "MARKET" },
    // Market orders are FILLED straight away. Limit orders start PENDING.
    status: { type: String, enum: ["PENDING", "FILLED", "CANCELLED"], default: "FILLED" },
    limitPrice: { type: Number, min: 0 }, // LIMIT orders only
    costAvg: { type: Number, min: 0 }, // LIMIT SELL only: average cost of the reserved shares
    price: { type: Number, min: 0 }, // executed price, set when the order is filled
    total: { type: Number, min: 0 }, // qty x price, set when the order is filled
    pnl: { type: Number }, // realised profit/loss (SELL orders only)
  },
  { timestamps: true },
);

// The matcher looks up all pending orders every few seconds.
OrdersSchema.index({ status: 1 });

module.exports = { OrdersSchema };
