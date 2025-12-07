const db = require("../config/db");

// Ajouter un plat
exports.ajouterPlat = (req, res) => {
  console.log("req.body =", req.body);
  console.log("req.file =", req.file);

  const { nom, prix, description } = req.body;
  const image = req.file ? req.file.filename : null;

  if (!nom || !prix) {
    return res.status(400).json({ message: "Nom et prix obligatoires" });
  }

  const sql = `INSERT INTO plats (nom, prix, description, image) VALUES (?, ?, ?, ?)`;

  db.query(sql, [nom, prix, description || null, image], (err, result) => {
    if (err) {
      console.error("Erreur MySQL :", err);
      return res.status(500).json({ message: "Erreur serveur", err });
    }

    res.status(201).json({
      message: "Plat ajouté",
      plat: { id: result.insertId, nom, prix, description, image },
    });
  });
};

// Récupérer tous les plats
exports.getPlats = (req, res) => {
  db.query("SELECT * FROM plats", (err, result) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });
    res.json(result);
  });
};

// Modifier un plat
exports.modifierPlat = (req, res) => {
  const { id } = req.params;
  const { nom, prix, description } = req.body;
  const image = req.file ? req.file.filename : null;

  const sql = `
    UPDATE plats 
    SET nom = ?, prix = ?, description = ?, image = COALESCE(?, image)
    WHERE id = ?
  `;

  db.query(sql, [nom, prix, description, image, id], (err) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });

    res.json({ message: "Plat modifié avec succès" });
  });
};

// Supprimer un plat
exports.supprimerPlat = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM plats WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ message: "Erreur serveur" });

    res.json({ message: "Plat supprimé" });
  });
};
