const mysql = require("mysql2");

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "restaurant_app"
});

// Test de connexion (correct avec pool)
db.getConnection((err, connection) => {
  if (err) {
    console.error("Erreur de connexion MySQL :", err);
  } else {
    console.log("MySQL connecté avec pool");
    connection.release();
  }
});

module.exports = db;
