import express from "express";
const router = express.Router();

import {getStats} from "../controllers/adminStatControllers.js";

router.get("/stats", getStats);

export default router;
