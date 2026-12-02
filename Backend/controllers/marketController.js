const { getQuotes, getIndices } = require("../services/market");

// GET /api/market/quotes -> live (simulated) prices for every stock
exports.getQuotes = (req, res) => res.status(200).json(getQuotes());

// GET /api/market/indices -> NIFTY 50 and SENSEX (simulated)
exports.getIndices = (req, res) => res.status(200).json(getIndices());
