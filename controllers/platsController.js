import db from "../config/db.js";

// Récupérer tous les plats
export const getPlats = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM plats");
    res.json(rows);
  } catch (err) {
    console.error("Erreur getPlats :", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Ajouter un plat
export const ajouterPlat = async (req, res) => {
  try {
    const { nom, prix, description } = req.body;
    const image = req.file ? req.file.filename : null;

    if (!nom || !prix) {
      return res.status(400).json({ message: "Nom et prix obligatoires" });
    }

    const sql =
      "INSERT INTO plats (nom, prix, description, image) VALUES (?, ?, ?, ?)";

    const [result] = await db.query(sql, [
      nom,
      prix,
      description || null,
      image,
    ]);

    res.status(201).json({
      id: result.insertId,
      nom,
      prix,
      description,
      image,
    });
  } catch (err) {
    console.error("Erreur ajouterPlat :", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Modifier un plat
export const modifierPlat = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, prix, description } = req.body;
    const image = req.file ? req.file.filename : null;

    const sql = `
      UPDATE plats 
      SET nom = ?, prix = ?, description = ?, image = COALESCE(?, image)
      WHERE id = ?
    `;

    await db.query(sql, [nom, prix, description, image, id]);

    res.json({ message: "Plat modifié" });
  } catch (err) {
    console.error("Erreur modifierPlat :", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Supprimer un plat
export const supprimerPlat = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM plats WHERE id = ?", [id]);

    res.json({ message: "Plat supprimé" });
  } catch (err) {
    console.error("Erreur supprimerPlat :", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
