// controllers/walletController.js
const bcrypt = require("bcryptjs");
const Wallet = require("../models/Wallet");
const User = require("../models/User");
const { isWalletOtpVerified } = require("./walletOtpController"); // uses in-memory store

// Add wallet
exports.addWallet = async (req, res) => {
  try {
    const { walletType, address, transactionPassword /*, otp - not required here*/ } = req.body;

    if (!walletType || !address || !transactionPassword) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Find user with transactionPassword (select explicitly if model hides it)
    const user = await User.findById(req.user.id).select("+transactionPassword");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (!user.transactionPassword) {
      return res.status(400).json({ success: false, message: "Please set your transaction password first." });
    }

    const isMatch = await bcrypt.compare(transactionPassword, user.transactionPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid transaction password" });
    }

    // OTP check using in-memory store
    const email = user.username || user.email;
    if (!isWalletOtpVerified(email)) {
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
    }

    // Save wallet
    const newWallet = new Wallet({
      user: req.user.id,
      walletType,
      address,
      status: "pending",
    });
    const savedWallet = await newWallet.save();

    return res.status(201).json({ success: true, message: "Wallet added successfully", wallet: savedWallet });
  } catch (err) {
    console.error("❌ Add wallet error:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Get wallets by user
exports.getWalletsByUser = async (req, res) => {
  try {
    const wallets = await Wallet.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, wallets });
  } catch (err) {
    console.error("❌ Get wallets error:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Delete wallet by user
exports.deleteWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!wallet) return res.status(404).json({ success: false, message: "Wallet not found" });
    return res.status(200).json({ success: true, message: "Wallet deleted successfully" });
  } catch (err) {
    console.error("❌ Delete wallet error:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Admin: get all wallets
exports.getAllWallets = async (req, res) => {
  try {
    const wallets = await Wallet.find()
      .populate("user", "fullName username role")  // Populating user details
      .sort({ createdAt: -1 });

    // Filter wallets whose user reference exists (in case user deleted)
    const validWallets = wallets.filter((w) => w.user);

    return res.status(200).json({ success: true, wallets: validWallets });
  } catch (err) {
    console.error("❌ Admin get wallets error:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};




// ✅ Admin update wallet status
exports.updateWalletStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // "approved" | "rejected" | "pending"

    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const wallet = await Wallet.findById(id);
    if (!wallet) return res.status(404).json({ message: "Wallet not found" });

    wallet.status = status;
    await wallet.save();

    res.status(200).json({ success: true, message: "Wallet status updated", wallet });
  } catch (err) {
    console.error("❌ Update wallet status error:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Admin delete wallet
exports.adminDeleteWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findByIdAndDelete(req.params.id);
    if (!wallet) return res.status(404).json({ success: false, message: "Wallet not found" });

    res.status(200).json({ success: true, message: "Wallet deleted successfully" });
  } catch (err) {
    console.error("❌ Admin delete wallet error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

