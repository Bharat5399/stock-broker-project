const express = require("express");
const { getHoldings, getPositions } = require("../controllers/portfolioController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// This router is mounted on "/api", so login is checked per route (not
// router-wide), otherwise unknown URLs would get 401 instead of 404.
router.get("/holdings", requireAuth, getHoldings);
router.get("/positions", requireAuth, getPositions);

module.exports = router;
