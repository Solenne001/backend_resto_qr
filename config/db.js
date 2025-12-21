import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD, // ⚠️ STRING OBLIGATOIRE
  database: process.env.DB_NAME,
  port: 3306, // ✅ ICI seulement
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test de connexion
(async () => {
  try {
    const connection = await db.getConnection();
    console.log("✅ DB connectée avec succès !");
    connection.release();
  } catch (err) {
    console.error("❌ Erreur connexion DB :", err);
  }
})();

export default db;
