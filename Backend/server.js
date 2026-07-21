require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const { exec } = require("child_process");
const http = require("http");

const connectDB = require("./db");
const routes = require("./routes");
const { initSocket } = require("./socket"); // ✅ fixed import------

const app = express();
const server = http.createServer(app);
initSocket(server); // ✅ initialize socket.io

app.set("trust proxy", true);
app.use(cors());
app.use(express.json());
app.use(["/uploads", "/api/uploads"], express.static(path.join(__dirname, "uploads")));

// ✅ Connect MongoDB
connectDB();

// ✅ Main API Routes
app.use("/api", routes);

// ✅ Webhook routes (no change)
app.post("/github-webhook", (req, res) => {
  console.log("🔔 GitHub Backend Webhook Triggered...");
  exec("bash /var/www/RoyalGoldIND-backend/deploy.sh >> /var/log/backend-webhook.log 2>&1 &");
  res.status(200).send("🚀 Backend deployment started...");
});

app.post("/github-webhook-frontend", (req, res) => {
  console.log("🎨 GitHub Frontend Webhook Triggered...");
  exec("bash /var/www/RoyalGoldIND-frontend/deploy.sh >> /var/log/frontend-webhook.log 2>&1 &");
  res.status(200).send("🚀 Frontend deployment started...");
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
