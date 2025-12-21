import db from "../config/db.js";

// 📌 Récupérer toutes les statistiques admin
export const getStats = async (req, res) => {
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
    LIMIT 5
  `;

  try {
    // 1️⃣ Total chiffre d’affaire
    const [totalCAResult] = await db.query(totalCA_SQL);
    const totalCA = totalCAResult[0]?.totalCA || 0;

    // 2️⃣ Ventes par jour
    const [ventesParJour] = await db.query(ventesParJour_SQL);

    // 3️⃣ Top 5 plats
    const [topPlats] = await db.query(topPlats_SQL);

    // ✔ Tout est OK → renvoyer les stats
    console.log("📊 ✔ Stats envoyées au front");
    res.json({
      totalCA,
      ventesParJour: ventesParJour || [],
      topPlats: topPlats || [],
    });
  } catch (err) {
    console.error("❌ ERREUR récupération stats admin :", err);
    res.status(500).json({
      message: "Erreur lors de la récupération des statistiques",
      error: err.message,
    });
  }
};
