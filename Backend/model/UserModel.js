const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    // Virtual cash available to trade with
    funds: {
      type: Number,
      default: require("../config").START_FUNDS,
      min: 0,
    },
  },
  { timestamps: true },
);

const UserModel = mongoose.model("User", userSchema);

module.exports = { UserModel };
