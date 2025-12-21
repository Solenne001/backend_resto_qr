import express from "express";
const router = express.Router();

import {genererQRCodeTable, genererTousLesQR, supprimerQR, getAllQR} from "../controllers/qrControllers.js";

// Routes QR
router.get("/table/:table_id", genererQRCodeTable);   // GET simple
router.post("/table/:table_id", genererQRCodeTable);  // POST depuis frontend
router.post("/generate-all", genererTousLesQR);       // Générer tous
router.delete("/table/:table_id", supprimerQR);       // Supprimer
router.get("/all", getAllQR);                         // Récupérer tous

export default router;
