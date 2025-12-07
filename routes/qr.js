const express = require("express");
const router = express.Router();
const qrController = require("../controllers/qrControllers");

router.get("/table/:table_id", qrController.genererQRCodeTable);   // GET simple
router.post("/table/:table_id", qrController.genererQRCodeTable);  // POST depuis frontend
router.post("/generate-all", qrController.genererTousLesQR);       // Générer tous
router.delete("/table/:table_id", qrController.supprimerQR);       // Supprimer
router.get("/all", qrController.getAllQR);                         // Récupérer tous

module.exports = router;
