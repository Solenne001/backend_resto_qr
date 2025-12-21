import express from "express";
import cors from "cors";
import path from "path";
import bodyParser from "body-parser";
import http from "http";
import { Server as SocketIO } from "socket.io";
import { fileURLToPath } from "url";
import { dirname } from "path";
import dotenv from "dotenv";

// 🔹 Charger les variables d'environnement
dotenv.config();

// 🔹 Pour __dirname en ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 🔹 Import des routes
import authRoutes from "./routes/auth.js";
import platsRoutes from "./routes/plats.js";
import commandesRoutes from "./routes/commandes.js";
import dashboardRoutes from "./routes/dashboard.js";
import qrRoutes from "./routes/qr.js";
import adminStatsRoutes from "./routes/adminStats.js";

// 🔹 Créer app AVANT de créer server
const app = express();
const server = http.createServer(app);

// 🔹 Socket.io
const io = new SocketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

// rendre io disponible partout
app.set("io", io);

// 🔹 Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 🔹 Socket.io connexion
io.on("connection", (socket) => {
  console.log("🔌 Nouvelle connexion socket :", socket.id);
});

// 🔹 Routes API
app.use("/api/auth", authRoutes);
app.use("/api/plats", platsRoutes);
app.use("/api/commandes", commandesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/qr", qrRoutes);
app.use("/api/admin", adminStatsRoutes);

// 🔹 Fichiers statiques
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/qr", express.static(path.join(__dirname, "uploads/qr")));

// 🔹 PORT (IMPORTANT)
const PORT = process.env.PORT || 5000;

// 🔹 Démarrer le serveur
server.listen(PORT, () => {
  console.log(`✅ Serveur lancé sur le port ${PORT}`);
});
