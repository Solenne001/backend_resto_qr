const express = require("express");
const router = express.Router();
const platsController = require("../controllers/platsController");
const multer = require("multer2"); // <-- CORRECTION ICI !!!

// Config multer pour upload des images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Routes plats
router.get("/", platsController.getPlats);
router.post("/", upload.single("image"), platsController.ajouterPlat);
router.put("/:id", upload.single("image"), platsController.modifierPlat);
router.delete("/:id", platsController.supprimerPlat);

module.exports = router;
