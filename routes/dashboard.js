const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardControllers");

router.get("/stats", dashboardController.getStats);
router.get("/top-plats", dashboardController.getTopPlats);

module.exports = router;
