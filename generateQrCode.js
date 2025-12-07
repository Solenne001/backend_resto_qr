const QRCode = require("qrcode");
const fs = require("fs");
const path = require("path");
const db = require("./config/db"); // ta connexion MySQL

const QR_FOLDER = path.join(__dirname, "uploads/qr");

// Créer le dossier si il n'existe pas
if (!fs.existsSync(QR_FOLDER)) {
  fs.mkdirSync(QR_FOLDER, { recursive: true });
}

const generateQRCodes = () => {
  // Récupérer toutes les tables
  db.query("SELECT id FROM tables_restaurant", async (err, tables) => {
    if (err) {
      console.error("Erreur récupération tables :", err);
      return;
    }

    for (const table of tables) {
      const url = `http://localhost:3000/commande/${table.id}`;
      const qrPath = path.join(QR_FOLDER, `table_${table.id}.png`);

      try {
        await QRCode.toFile(qrPath, url, { width: 300 });
        console.log(`QR code généré pour table ${table.id} -> ${qrPath}`);
      } catch (err) {
        console.error(`Erreur génération QR table ${table.id}:`, err);
      }
    }

    console.log("Tous les QR codes générés !");
    process.exit(0);
  });
};

generateQRCodes();
