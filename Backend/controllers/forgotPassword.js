const bcrypt = require("bcrypt");
const User = require("../models/User");
const crypto = require("crypto");

const ENCRYPTION_KEY = process.env.FRONT_AES_KEY; // 32-byte secret key

function decryptAES(encryptedData, ivHex) {
  const iv = Buffer.from(ivHex, "hex");
  const encryptedText = Buffer.from(encryptedData, "base64");

  const decipher = crypto.createDecipheriv("aes-256-cbc", Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return JSON.parse(decrypted.toString());
}

// ✅ 1. Check user existence
exports.checkUser = async (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: "Email is required" });

  try {
    const user = await User.findOne({ username: email });
    if (user) {
      return res.json({ exists: true });
    } else {
      return res.status(404).json({ exists: false, message: "User not found" });
    }
  } catch (err) {
    console.error("Check user error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ✅ 2. Reset password
exports.resetPassword = async (req, res) => {
  const { content, iv } = req.body;

  let decrypted;
  try {
    decrypted = decryptAES(content, iv);
  } catch (err) {
    console.error("Decryption failed:", err.message);
    return res.status(400).json({ message: "Decryption failed" });
  }

  const { email, newPassword } = decrypted;

  if (!email || !newPassword) {
    return res.status(400).json({ message: "Email and new password required" });
  }

  try {
    const user = await User.findOne({ username: email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    return res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error("Reset password error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};
