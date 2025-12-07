const db = require("../config/db");

// 📌 Récupérer toutes les statistiques admin
exports.getStats = (req, res) => {
  console.log("📊 [ADMIN] Demande de stats reçue");

  const totalCA_SQL = `
    SELECT COALESCE(SUM(total), 0) AS totalCA
    FROM commandes
    WHERE statut IS NULL OR statut != 'annule'
  `;

  const ventesParJour_SQL = `
    SELECT DATE(created_at) AS date, COALESCE(SUM(total), 0) AS total
    FROM commandes
    WHERE statut IS NULL OR statut != 'annule'
    GROUP BY DATE(created_at)
    ORDER BY date DESC
    LIMIT 7
  `;

  const topPlats_SQL = `
   SELECT p.nom, SUM(cp.quantite) AS totalVendu
FROM commandes_plats cp
JOIN plats p ON cp.plat_id = p.id
JOIN commandes c ON cp.commande_id = c.id
WHERE c.statut != 'annule'
GROUP BY cp.plat_id
ORDER BY totalVendu DESC
LIMIT 5;

  `;

  // ---------------------------
  // 🔹 1️⃣ TOTAL chiffre d’affaire
  // ---------------------------
  db.query(totalCA_SQL, (err1, totalCA) => {
    if (err1) {
      console.error("❌ ERREUR SQL TOTAL CA :", err1);
      return res.status(500).json({
        message: "Erreur lors du calcul du chiffre d'affaire",
        error: err1
      });
    }

    // ---------------------------
    // 🔹 2️⃣ Ventes par jour
    // ---------------------------
    db.query(ventesParJour_SQL, (err2, ventes) => {
      if (err2) {
        console.error("❌ ERREUR SQL VENTES PAR JOUR :", err2);
        return res.status(500).json({
          message: "Erreur lors de la récupération des ventes par jour",
          error: err2
        });
      }

      // ---------------------------
      // 🔹 3️⃣ TOP 5 plats
      // ---------------------------
      db.query(topPlats_SQL, (err3, topPlats) => {
        if (err3) {
          console.error("❌ ERREUR SQL TOP PLATS :", err3);
          return res.status(500).json({
            message: "Erreur lors de la récupération des plats les plus vendus",
            error: err3
          });
        }

        // ✔ Tout est OK → renvoyer les stats
        console.log("📊 ✔ Stats envoyées au front");

        res.json({
          totalCA: totalCA[0]?.totalCA || 0,
          ventesParJour: ventes || [],
          topPlats: topPlats || []
        });
      });
    });
  });
};
