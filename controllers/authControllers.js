const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  try {
    // Vérifie que req.body existe
    if (!req.body) {
      return res.status(400).json({ message: "Données manquantes" });
    }

    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ message: "Email et mot de passe requis" });
    }

    // Requête MySQL avec Promise
    const sql = "SELECT * FROM utilisateurs WHERE LOWER(TRIM(email)) = ?";
    const queryPromise = (sql, values) =>
      new Promise((resolve, reject) => {
        db.query(sql, values, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });

    const result = await queryPromise(sql, [email]);

    if (result.length === 0) {
      return res.status(400).json({ message: "Email ou mot de passe incorrect" });
    }

    const user = result[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Email ou mot de passe incorrect" });
    }

    // Génération du token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "SECRET_KEY", // utiliser une variable d'environnement
      { expiresIn: "1d" }
    );

    res.json({
      message: "Connexion réussie",
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

exports.register = async (req, res) => {
  try {
    const { email, password, secret } = req.body;

    // Vérifie les champs
    if (!email || !password || !secret) {
      return res.status(400).json({ message: "Champs requis manquants" });
    }

    // Vérifie le secret
    if (secret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ message: "Secret admin invalide" });
    }

    // Normalisation email
    const normalizedEmail = email.trim().toLowerCase();

    // Vérifie si l'admin existe déjà
    const [rows] = await db.execute(
      "SELECT * FROM utilisateurs WHERE LOWER(TRIM(email)) = ?",
      [normalizedEmail]
    );

    if (rows.length > 0) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insérer dans la DB
    await db.execute(
      "INSERT INTO utilisateurs (email, password, role) VALUES (?, ?, 'admin')",
      [normalizedEmail, hashedPassword]
    );

    res.status(201).json({ message: "Admin créé avec succès" });
  } catch (err) {
    console.error("Erreur register:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
