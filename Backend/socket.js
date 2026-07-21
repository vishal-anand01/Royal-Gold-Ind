// socket.js
const { Server } = require("socket.io");

let ioInstance = null;
let adminSockets = new Set();

const initSocket = (server) => {
  ioInstance = new Server(server, {
    path: "/socket.io/",
    cors: {
      origin: "*",                   // allow all origins
      methods: ["GET", "POST"],
      credentials: true,
      transports: ["websocket", "polling"], // required for production
    },
    allowEIO3: true,                  // prevent websocket handshake errors
    pingTimeout: 30000,
    pingInterval: 25000,
  });

  ioInstance.on("connection", (socket) => {
    console.log("🔌 Socket Connected:", socket.id);

    // Admin registers for receiving notifications
    socket.on("registerAdmin", () => {
      adminSockets.add(socket.id);
      console.log("👑 Admin Registered:", socket.id);
    });

    // Clean from memory on disconnect
    socket.on("disconnect", () => {
      adminSockets.delete(socket.id);
      console.log("❌ Socket Disconnected:", socket.id);
    });
  });

  return ioInstance;
};

// Send notification to all connected admins
const sendAdminNotification = (data) => {
  if (!ioInstance) return;

  adminSockets.forEach((socketId) => {
    ioInstance.to(socketId).emit("newNotification", data);
  });

  console.log("📨 Notification sent to admins:", data);
};

module.exports = { initSocket, sendAdminNotification };
