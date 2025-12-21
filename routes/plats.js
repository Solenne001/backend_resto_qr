import express from "express";
import multer from "multer2";
import {
  getPlats,
  ajouterPlat,
  modifierPlat,
  supprimerPlat,
} from "../controllers/platsController.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

router.get("/", getPlats);
router.post("/", upload.single("image"), ajouterPlat);
router.put("/:id", upload.single("image"), modifierPlat);
router.delete("/:id", supprimerPlat);

export default router;
