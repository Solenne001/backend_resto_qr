import db from "../config/db.js";

// ------- Stats globales pour dashboard -------
export const getStats = async (req, res) => {
  const sql = `
    SELECT 
      (SELECT SUM(total) FROM commandes WHERE DATE(created_at)=CURDATE()) AS totalJour,
      (SELECT SUM(total) FROM commandes WHERE MONTH(created_at)=MONTH(CURDATE())) AS totalMois,
      (SELECT COUNT(*) FROM commandes) AS nbCommandes
  `;

  try {
    const [result] = await db.query(sql); // pas de callback !
    res.json(result[0]);
  } catch (err) {
    console.error("Erreur récupération stats :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// ------- Top 5 plats vendus -------
export const getTopPlats = async (req, res) => {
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

  try {
    const [result] = await db.query(sql); // async/await
    res.json(result);
  } catch (err) {
    console.error("Erreur récupération top plats :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};
