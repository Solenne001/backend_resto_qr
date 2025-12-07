const express = require("express");
const router = express.Router();
const c = require("../controllers/commandesControllers");

// Créer une commande
router.post("/", c.ajouterCommande);

// Récupérer une commande par ID
router.get("/", c.getCommandes);            // Toutes les commandes
router.get("/:id", c.getCommandeById);      // Commande par ID
router.post("/", c.ajouterCommande);        // Ajouter commande
router.put("/:id/recue", c.marquerCommeRecue);
router.delete("/delete/jour", c.supprimerCommandesJour);
router.delete("/delete/semaine", c.supprimerCommandesSemaine);

module.exports = router;
