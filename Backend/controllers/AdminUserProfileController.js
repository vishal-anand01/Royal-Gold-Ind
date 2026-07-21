const User = require("../models/User");
const Wallet = require("../models/Wallet");
const Bank = require("../models/BankDetail");

// ========================================
// Get All Users (Admin)
// =============================
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // Exclude password
    res.json({ users });
  } catch (err) {
    console.error("Get All Users Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// =============================
// Get Single User Full Details
// =============================
exports.getUserDetails = async (req, res) => {
  try {
    const userId = req.params.id;

    // Fetch user
    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    // Fetch wallets
    const wallets = await Wallet.find({ user: userId });

    // Fetch bank accounts
    const banks = await Bank.find({ userId });

    res.json({
      user,
      wallets,
      banks,
    });
  } catch (err) {
    console.error("Get User Details Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
