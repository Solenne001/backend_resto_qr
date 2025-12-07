const db = require("../config/db");

// Ajouter une commande
exports.ajouterCommande = (req, res) => {
  const io = req.app.get("io"); // ✔ Récupérer IO ici

  const { items, total, type, table_id } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: "Panier vide" });
  }

  const sql =
    "INSERT INTO commandes (table_id, statut, total, type) VALUES (?, ?, ?, ?)";
  db.query(
    sql,
    [table_id || null, "en_attente", total, type || "sur_place"],
    (err, result) => {
      if (err) {
        console.log("Erreur création commande :", err);
        return res.status(500).json({ message: "Erreur serveur" });
      }

      const commandeId = result.insertId;

      // Insertion des items
      const sqlItems =
        "INSERT INTO commande_items (commande_id, plat_id, quantite, prix_unit) VALUES ?";
      const values = items.map((i) => [
        commandeId,
        i.platId,
        i.quantite,
        i.prix,
      ]);

      db.query(sqlItems, [values], (err2) => {
        if (err2) {
          console.log("Erreur items commande :", err2);
          return res.status(500).json({ message: "Erreur serveur" });
        }

        // 🔥 Récupérer les plats pour envoyer dans la notification
        const sqlPlats = `
          SELECT GROUP_CONCAT(p.nom SEPARATOR ', ') AS plats
          FROM commande_items ci
          LEFT JOIN plats p ON ci.plat_id = p.id
          WHERE ci.commande_id = ?
        `;

        db.query(sqlPlats, [commandeId], (err3, rows) => {
          const plats = rows?.[0]?.plats || "";

          // 🔥 Émettre la nouvelle commande via Socket.io
          io.emit("nouvelle_commande", {
            id: commandeId,
            total,
            type: type || "sur_place",
            plats,
            table_id,
            created_at: new Date(),
          });

          res.json({ message: "Commande envoyée", id: commandeId });
        });
      });
    }
  );
};

// 📌 Récupérer toutes les commandes
exports.getCommandes = (req, res) => {
  const sql = `
    SELECT c.*, GROUP_CONCAT(p.nom SEPARATOR ', ') AS plats
    FROM commandes c
    LEFT JOIN commande_items ci ON c.id = ci.commande_id
    LEFT JOIN plats p ON ci.plat_id = p.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ message: "Erreur serveur", err });
    res.json(rows);
  });
};

// 📌 Récupérer commande par ID
exports.getCommandeById = (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT c.*, GROUP_CONCAT(p.nom SEPARATOR ', ') AS plats
    FROM commandes c
    LEFT JOIN commande_items ci ON c.id = ci.commande_id
    LEFT JOIN plats p ON ci.plat_id = p.id
    WHERE c.id = ?
    GROUP BY c.id
  `;
  db.query(sql, [id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Erreur serveur", err });
    res.json(rows[0]);
  });
};

// 📌 Marquer commande comme reçue
exports.marquerCommeRecue = (req, res) => {
  const io = req.app.get("io"); // ✔ socket ici aussi
  const { id } = req.params;

  io.emit("commande_recue", { id });

  db.query("UPDATE commandes SET statut = 'servi' WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ message: "Erreur serveur", err });
    res.json({ message: "Commande marquée comme servie" });
  });
};

// 📌 Supprimer commandes du jour
exports.supprimerCommandesJour = (req, res) => {
  db.query("DELETE FROM commandes WHERE DATE(created_at) = CURDATE()", (err) => {
    if (err) return res.status(500).json({ message: "Erreur serveur", err });
    res.json({ message: "Commandes du jour supprimées" });
  });
};

// 📌 Supprimer commandes de la semaine
exports.supprimerCommandesSemaine = (req, res) => {
  db.query(
    "DELETE FROM commandes WHERE YEARWEEK(created_at,1) = YEARWEEK(NOW(),1)",
    (err) => {
      if (err) return res.status(500).json({ message: "Erreur serveur", err });
      res.json({ message: "Commandes de la semaine supprimées" });
    }
  );
};
