import db from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// ======================
// 📌 LOGIN ADMIN
// ======================
export const login = async (req, res) => {
  try {
    console.log("🔥 LOGIN HIT");
    console.log("📥 BODY REÇU :", req.body);

    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        message: "Email et mot de passe requis",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 🔍 Récupérer utilisateur
    const [rows] = await db.query(
      "SELECT * FROM utilisateurs WHERE LOWER(TRIM(email)) = ?",
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        message: "Email ou mot de passe incorrect",
      });
    }

    const user = rows[0];

    // 🔐 Vérification mot de passe
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Email ou mot de passe incorrect",
      });
    }

    // 🎟️ Génération JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "1d" }
    );

    console.log("✅ LOGIN OK :", user.email);

    return res.json({
      message: "Connexion réussie",
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ ERREUR LOGIN :", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
};

// ======================
// 📌 REGISTER ADMIN
// ======================
export const register = async (req, res) => {
  try {
    console.log("📝 REGISTER HIT", req.body);

    const { email, password, secret } = req.body || {};

    if (!email || !password || !secret) {
      return res.status(400).json({
        message: "Champs requis manquants",
      });
    }

    if (secret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({
        message: "Secret admin invalide",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 🔍 Vérifier doublon
    const [existing] = await db.query(
      "SELECT id FROM utilisateurs WHERE LOWER(TRIM(email)) = ?",
      [normalizedEmail]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        message: "Email déjà utilisé",
      });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO utilisateurs (email, password, role) VALUES (?, ?, 'admin')",
      [normalizedEmail, hashedPassword]
    );

    console.log("✅ ADMIN CRÉÉ :", normalizedEmail);

    return res.status(201).json({
      message: "Admin créé avec succès",
    });
  } catch (error) {
    console.error("❌ ERREUR REGISTER :", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
};
