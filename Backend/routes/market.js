const express = require("express");
const { getQuotes, getIndices } = require("../controllers/marketController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/quotes", getQuotes);
router.get("/indices", getIndices);

module.exports = router;
