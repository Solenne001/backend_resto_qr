import db from "../config/db.js";

// Ajouter une commande
export const ajouterCommande = async (req, res) => {
  const io = req.app.get("io");
  const { items, total, type, table_id } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: "Panier vide" });
  }

  try {
    // Créer la commande
    const sqlCommande =
      "INSERT INTO commandes (table_id, statut, total, type) VALUES (?, ?, ?, ?)";
    const [result] = await db.query(sqlCommande, [
      table_id || null,
      "en_attente",
      total,
      type || "sur_place",
    ]);

    const commandeId = result.insertId;

    // Insérer les items
    const sqlItems =
      "INSERT INTO commande_items (commande_id, plat_id, quantite, prix_unit) VALUES ?";
    const values = items.map((i) => [commandeId, i.platId, i.quantite, i.prix]);
    await db.query(sqlItems, [values]);

    // Récupérer les plats pour notification
    const sqlPlats = `
      SELECT GROUP_CONCAT(p.nom SEPARATOR ', ') AS plats
      FROM commande_items ci
      LEFT JOIN plats p ON ci.plat_id = p.id
      WHERE ci.commande_id = ?
    `;
    const [rows] = await db.query(sqlPlats, [commandeId]);
    const plats = rows?.[0]?.plats || "";

    // Émettre la nouvelle commande via Socket.io
    io.emit("nouvelle_commande", {
      id: commandeId,
      total,
      type: type || "sur_place",
      plats,
      table_id,
      created_at: new Date(),
    });

    res.json({ message: "Commande envoyée", id: commandeId });
  } catch (err) {
    console.error("Erreur ajout commande :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Récupérer toutes les commandes
export const getCommandes = async (req, res) => {
  const sql = `
    SELECT c.*, 
           GROUP_CONCAT(p.nom SEPARATOR ', ') AS plats
    FROM commandes c
    LEFT JOIN commande_items ci ON c.id = ci.commande_id
    LEFT JOIN plats p ON ci.plat_id = p.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `;

  try {
    const [rows] = await db.query(sql);
    res.json(rows || []);
  } catch (err) {
    console.error("Erreur récupération commandes :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Récupérer commande par ID
export const getCommandeById = async (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT c.*, GROUP_CONCAT(p.nom SEPARATOR ', ') AS plats
    FROM commandes c
    LEFT JOIN commande_items ci ON c.id = ci.commande_id
    LEFT JOIN plats p ON ci.plat_id = p.id
    WHERE c.id = ?
    GROUP BY c.id
  `;

  try {
    const [rows] = await db.query(sql, [id]);
    if (!rows.length) return res.status(404).json({ message: "Commande non trouvée" });
    res.json(rows[0]);
  } catch (err) {
    console.error("Erreur récupération commande par ID :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Marquer commande comme reçue
export const marquerCommeRecue = async (req, res) => {
  const io = req.app.get("io");
  const { id } = req.params;

  try {
    io.emit("commande_recue", { id });
    await db.query("UPDATE commandes SET statut = 'servi' WHERE id = ?", [id]);
    res.json({ message: "Commande marquée comme servie" });
  } catch (err) {
    console.error("Erreur mise à jour commande :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Supprimer commandes du jour
export const supprimerCommandesJour = async (req, res) => {
  try {
    await db.query("DELETE FROM commandes WHERE DATE(created_at) = CURDATE()");
    res.json({ message: "Commandes du jour supprimées" });
  } catch (err) {
    console.error("Erreur suppression commandes du jour :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Supprimer commandes de la semaine
export const supprimerCommandesSemaine = async (req, res) => {
  try {
    await db.query(
      "DELETE FROM commandes WHERE YEARWEEK(created_at,1) = YEARWEEK(NOW(),1)"
    );
    res.json({ message: "Commandes de la semaine supprimées" });
  } catch (err) {
    console.error("Erreur suppression commandes de la semaine :", err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};
