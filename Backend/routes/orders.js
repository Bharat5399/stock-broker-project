const express = require("express");
const { listOrders, placeOrder } = require("../controllers/ordersController");
const { requireAuth } = require("../middleware/auth");
const { orderLimiter } = require("../middleware/rateLimit");

const router = express.Router();
router.use(requireAuth);

router.get("/", listOrders);
router.post("/", orderLimiter, placeOrder);

module.exports = router;
