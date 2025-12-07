const express = require("express");
const router = express.Router();
const adminStats = require("../controllers/adminStatControllers");

router.get("/stats", adminStats.getStats);

module.exports = router;
