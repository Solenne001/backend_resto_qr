const express = require("express");
const cors = require("cors");
const path = require("path");
const bodyParser = require("body-parser");
const http = require("http");
const socketIo = require("socket.io");

// Créer app AVANT de créer server
const app = express();
const server = http.createServer(app);

// Initialiser Socket.io
const io = socketIo(server, {
  cors: {
    origin: "*"
  }
});

// rendre io disponible dans req.app
app.set("io", io);

// Import des routes
const authRoutes = require("./routes/auth");
const platsRoutes = require("./routes/plats");
const commandesRoutes = require("./routes/commandes");
const dashboardRoutes = require("./routes/dashboard");
const qrRoutes = require("./routes/qr");
const adminStatsRoutes = require("./routes/adminStats");

// Middlewares globaux
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Socket.io connexion
io.on("connection", (socket) => {
  console.log("Nouvelle connexion socket :", socket.id);
});

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api/plats", platsRoutes);
app.use("/api/commandes", commandesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/qr", qrRoutes);
app.use("/api/admin", adminStatsRoutes);

// Servir les images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/qr", express.static("uploads/qr"));

// Démarrer le serveur
server.listen(5000, () => console.log("Serveur sur port 5000"));
