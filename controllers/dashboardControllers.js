const db = require("../config/db");

// ------- Stats globales pour dashboard -------
exports.getStats = (req, res) => {
  const sql = `
    SELECT 
      (SELECT SUM(total) FROM commandes WHERE DATE(created_at)=CURDATE()) AS totalJour,
      (SELECT SUM(total) FROM commandes WHERE MONTH(created_at)=MONTH(CURDATE())) AS totalMois,
      (SELECT COUNT(*) FROM commandes) AS nbCommandes
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ message: "Erreur serveur", err });

    res.json(result[0]);
  });
};

// ------- Top 5 plats vendus -------
exports.getTopPlats = (req, res) => {
  const sql = `
    SELECT p.nom AS name, COUNT(ci.plat_id) AS qty
    FROM commande_items ci
    JOIN plats p ON ci.plat_id = p.id
    JOIN commandes c ON ci.commande_id = c.id
    WHERE c.statut != 'annule'
    GROUP BY ci.plat_id
    ORDER BY qty DESC
    LIMIT 5
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ message: "Erreur serveur", err });
    res.json(result);
  });
};
