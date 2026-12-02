const { Schema } = require("mongoose");

const OrdersSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 }, // executed price
    mode: { type: String, required: true, enum: ["BUY", "SELL"] },
    total: { type: Number, required: true, min: 0 }, // qty x price
    pnl: { type: Number }, // realised profit/loss (SELL orders only)
  },
  { timestamps: true },
);

module.exports = { OrdersSchema };
