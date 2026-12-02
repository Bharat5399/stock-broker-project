const express = require("express");
const { getAccount, addFunds } = require("../controllers/accountController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", getAccount);
router.post("/funds", addFunds);

module.exports = router;
