import express from "express";
const router = express.Router();

import { getStats, getTopPlats } from "../controllers/dashboardControllers.js";

router.get("/stats", getStats);
router.get("/top-plats", getTopPlats);

export default router;
