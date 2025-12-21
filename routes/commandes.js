import express from "express";
const router = express.Router();

import { 
  getCommandes, 
  getCommandeById, 
  ajouterCommande, 
  marquerCommeRecue, 
  supprimerCommandesJour, 
  supprimerCommandesSemaine 
} from "../controllers/commandesControllers.js";

// Créer une commande
router.post("/", ajouterCommande);

// Récupérer les commandes
router.get("/", getCommandes);            // Toutes les commandes
router.get("/:id", getCommandeById);      // Commande par ID

// Marquer une commande comme reçue
router.put("/:id/recue", marquerCommeRecue);

// Supprimer les commandes
router.delete("/delete/jour", supprimerCommandesJour);
router.delete("/delete/semaine", supprimerCommandesSemaine);

export default router;
