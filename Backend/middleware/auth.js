// middleware/auth.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  try {
    // 🧩 Extract token from Authorization header
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res.status(401).json({ message: "Unauthorized: No token provided." });
    }

    // 🔐 Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 🆔 Handle various possible payload key names (for safety)
    const userId = decoded.id || decoded._id || decoded.userId;
    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload." });
    }

    // 👤 Find user in DB
    const user = await User.findById(userId).select("+transactionPassword");
    if (!user) {
      return res.status(401).json({ message: "User not found. Token invalid." });
    }

    // 🧠 (Optional) Verify session consistency (prevent parallel logins)
    if (decoded.sessionId && user.sessionId && decoded.sessionId !== user.sessionId) {
      return res.status(401).json({ message: "Session invalid. Please login again." });
    }

    // ✅ Attach user to request
    req.user = {
      id: user._id,
      username: user.username,
      email: user.username,
      role: user.role,
    };

    next();
  } catch (err) {
    console.error("❌ Auth Middleware Error:", err.message);

    // ⚠️ Common JWT errors
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired. Please login again." });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token. Please login again." });
    }

    return res.status(401).json({ message: "Unauthorized", error: err.message });
  }
};
