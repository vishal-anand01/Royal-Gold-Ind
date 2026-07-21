const pool = require("../db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const User = require("../models/User");
const DeletedUser = require("../models/DeletedUser");

const algorithm = "aes-256-cbc";
const ENCRYPTION_KEY = process.env.FRONT_AES_KEY; // Must be 32 bytes

function decryptAES(encryptedData, ivHex) {
  const iv = Buffer.from(ivHex, "hex");
  const encryptedText = Buffer.from(encryptedData, "base64");
  const decipher = crypto.createDecipheriv("aes-256-cbc", Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return JSON.parse(decrypted.toString());
}

exports.login = async (req, res) => {
  try {
    const { content, iv, captchaToken } = req.body;

    if (!content || !iv)
      return res.status(400).json({ message: "Missing encrypted payload" });
    if (!captchaToken)
      return res.status(400).json({ message: "Captcha required" });

    // 🔓 Decrypt incoming AES payload
    let decrypted;
    try {
      decrypted = decryptAES(content, iv);
    } catch (err) {
      return res.status(400).json({ message: "Decryption failed" });
    }

    const { username, password } = decrypted;

    // 🟢 Step 1: Check active user
    const user = await User.findOne({ username });

    // 🧠 Step 2: If no active user, check if it was deleted
    if (!user) {
      const deletedUser = await DeletedUser.findOne({ username });
      if (deletedUser) {
        return res.status(403).json({
          message: "Your account has been deleted by admin. Please contact support.",
        });
      } else {
        return res.status(404).json({
          message: "User ID not found. Please check and try again.",
        });
      }
    }

    // 🟢 Step 3: Match password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Incorrect password. Please try again.",
      });
    }

    // 🟢 Step 4: Generate new session + JWT
    const sessionId = crypto.randomUUID();
    await User.updateOne(
      { _id: user._id },
      { sessionId, lastLogin: new Date() }
    );

    const token = jwt.sign(
      {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
        sessionId,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.json({ token });
  } catch (err) {
    console.error("🔥 Unexpected login error:", err);
    return res.status(500).json({
      message: "An unexpected error occurred. Please try again later.",
    });
  }
};
