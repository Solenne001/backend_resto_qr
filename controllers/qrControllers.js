import QRCode from "qrcode";
import db from "../config/db.js"; // Assure-toi que c'est mysql2/promise

// 🔹 Générer QR pour 1 table
export const genererQRCodeTable = async (req, res) => {
  try {
    const { table_id } = req.params;

    // Vérifier doublon
    const [existing] = await db.query(
      "SELECT * FROM qr_codes WHERE table_id = ?",
      [table_id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: "Ce numéro de table existe déjà." });
    }

    const url = `${process.env.FRONT_URL || "http://localhost:3000"}/commande/${table_id}`;
    const qrCodeData = await QRCode.toDataURL(url);

    // Insérer dans la BD
    await db.query(
      "INSERT INTO qr_codes (table_id, qr_url) VALUES (?, ?)",
      [table_id, url]
    );

    res.json({ table_id, qrCode: qrCodeData, url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur génération QR code", error: err.message });
  }
};

// 🔹 Générer QR pour toutes les tables
export const genererTousLesQR = async (req, res) => {
  try {
    const tables = req.body.tables || [];
    const qrList = [];

    for (let table_id of tables) {
      // Vérifier doublon
      const [existing] = await db.query(
        "SELECT * FROM qr_codes WHERE table_id = ?",
        [table_id]
      );
      if (existing.length > 0) continue;

      const url = `${process.env.FRONT_URL || "http://localhost:3000"}/commande/${table_id}`;
      const qrCode = await QRCode.toDataURL(url);

      await db.query(
        "INSERT INTO qr_codes (table_id, qr_url) VALUES (?, ?)",
        [table_id, url]
      );

      qrList.push({ table_id, qrCode, url });
    }

    res.json(qrList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur génération QR codes", error: err.message });
  }
};

// 🔹 Supprimer un QR
export const supprimerQR = async (req, res) => {
  try {
    const { table_id } = req.params;

    await db.query("DELETE FROM qr_codes WHERE table_id = ?", [table_id]);
    res.json({ message: `QR table ${table_id} supprimé` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur suppression QR", error: err.message });
  }
};

// 🔹 Récupérer tous les QR existants
export const getAllQR = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM qr_codes ORDER BY table_id ASC");

    // Générer QR pour l’affichage
    const qrList = await Promise.all(
      rows.map(async (row) => {
        const qrCode = await QRCode.toDataURL(row.qr_url);
        return { table_id: row.table_id, url: row.qr_url, qrCode };
      })
    );

    res.json(qrList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur récupération QR", error: err.message });
  }
};
