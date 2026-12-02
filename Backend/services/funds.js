const { UserModel } = require("../model/UserModel");
const config = require("../config");

const START_FUNDS = config.START_FUNDS;

// Accounts created before funds existed get the starting balance once.
async function ensureFunds(userId) {
  await UserModel.updateOne(
    { _id: userId, funds: { $exists: false } },
    { $set: { funds: START_FUNDS } },
  );
}

module.exports = { START_FUNDS, ensureFunds };
