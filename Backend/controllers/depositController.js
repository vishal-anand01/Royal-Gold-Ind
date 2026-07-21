const Deposit = require("../models/Deposit");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const updateUserSummary = require("../utils/calcSummary");

/**
 * ================================
 * USER → REQUEST DEPOSIT
 * POST /api/user/deposit/request
 * ================================
 */
exports.requestDeposit = async (req, res) => {
  try {
    const {
      amount,
      amountType,
      depositMethod,
      transactionPassword,
      notes,
      walletAddress,
      bankDetails,
    } = req.body;

    /* ---------------- VALIDATION ---------------- */
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "⚠ Invalid deposit amount",
      });
    }

    if (!depositMethod) {
      return res.status(400).json({
        success: false,
        message: "⚠ Deposit method required",
      });
    }

    if (!transactionPassword) {
      return res.status(400).json({
        success: false,
        message: "⚠ Transaction password required",
      });
    }

    /* ---------------- USER FETCH ---------------- */
    const user = await User.findById(req.user.id).select(
      "+transactionPassword"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    /* ---------------- PASSWORD CHECK (FIXED) ---------------- */
    const isMatch = await bcrypt.compare(
      transactionPassword,
      user.transactionPassword || ""
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "❌ Invalid transaction password",
      });
    }

    /* ---------------- METHOD-SPECIFIC CHECKS ---------------- */
    if (
      (depositMethod === "USDT_BEP20" || depositMethod === "USDT_TRC20") &&
      !walletAddress
    ) {
      return res.status(400).json({
        success: false,
        message: "⚠ Wallet address / Txn hash required",
      });
    }

    if (depositMethod === "BANK") {
      if (
        !bankDetails ||
        !bankDetails.accountHolderName ||
        !bankDetails.bankName ||
        !bankDetails.accountNumber ||
        !bankDetails.ifscCode
      ) {
        return res.status(400).json({
          success: false,
          message: "⚠ Please fill all bank details",
        });
      }
    }

    /* ---------------- CREATE DEPOSIT ---------------- */
    const deposit = await Deposit.create({
      userId: user._id,
      amount: Number(amount),
      amountType: amountType || "USD",
      depositMethod,
      notes: notes || "",
      walletAddress:
        depositMethod === "USDT_BEP20" || depositMethod === "USDT_TRC20"
          ? walletAddress
          : "",
      bankDetails: depositMethod === "BANK" ? bankDetails : {},
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "✅ Deposit request submitted successfully",
      deposit,
    });
  } catch (err) {
    console.error("Deposit error:", err);
    return res.status(500).json({
      success: false,
      message: "❌ Deposit request failed",
    });
  }
};

/**
 * ================================
 * USER → MY DEPOSIT HISTORY
 * GET /api/user/deposit/history
 * ================================
 */
exports.getMyDeposits = async (req, res) => {
  try {
    const deposits = await Deposit.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return res.json(deposits);
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to load deposit history",
    });
  }
};

/**
 * ================================
 * ADMIN → GET PENDING DEPOSITS
 * GET /api/admin/deposits/pending
 * ================================
 */
exports.getPendingDeposits = async (req, res) => {
  const deposits = await Deposit.find({ status: "pending" })
    .populate("userId", "fullName username userId")
    .sort({ createdAt: -1 });

  res.json(deposits);
};

// GET /api/admin/deposits
exports.getAllDeposits = async (req, res) => {
  const deposits = await Deposit.find()
    .populate("userId", "fullName username userId")
    .sort({ createdAt: -1 });

  res.json(deposits);
};

/**
 * ADMIN → APPROVE DEPOSIT
 * POST /api/admin/deposit/:id/approve
 */
exports.approveDeposit = async (req, res) => {
  try {
    const deposit = await Deposit.findById(req.params.id);
    if (!deposit) {
      return res
        .status(404)
        .json({ success: false, message: "Deposit not found" });
    }

    if (deposit.status === "approved") {
      return res.status(400).json({
        success: false,
        message: "Deposit already approved",
      });
    }

    const user = await User.findById(deposit.userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // ✅ ADD DEPOSIT INCOME
    user.summary.depositIncome =
      (user.summary.depositIncome || 0) + deposit.amount;

    await user.save();
    await updateUserSummary(user._id);

    deposit.status = "approved";
    deposit.processedBy = req.user.id;
    deposit.processedAt = new Date();
    await deposit.save();

    res.json({
      success: true,
      message: "✅ Deposit approved successfully",
    });
  } catch (err) {
    console.error("Approve Deposit Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * ADMIN → REJECT DEPOSIT
 * POST /api/admin/deposit/:id/reject
 */
exports.rejectDeposit = async (req, res) => {
  try {
    const deposit = await Deposit.findById(req.params.id);
    if (!deposit) {
      return res
        .status(404)
        .json({ success: false, message: "Deposit not found" });
    }

    if (deposit.status === "rejected") {
      return res.status(400).json({
        success: false,
        message: "Deposit already rejected",
      });
    }

    const user = await User.findById(deposit.userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // 🔁 ROLLBACK ONLY IF APPROVED
    if (deposit.status === "approved") {
      user.summary.depositIncome =
        (user.summary.depositIncome || 0) - deposit.amount;

      if (user.summary.depositIncome < 0) {
        user.summary.depositIncome = 0;
      }

      await user.save();
      await updateUserSummary(user._id);
    }

    deposit.status = "rejected";
    deposit.processedBy = req.user.id;
    deposit.processedAt = new Date();
    await deposit.save();

    res.json({
      success: true,
      message: "❌ Deposit rejected successfully",
    });
  } catch (err) {
    console.error("Reject Deposit Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteDeposit = async (req, res) => {
  try {
    const deposit = await Deposit.findById(req.params.id);
    if (!deposit) {
      return res
        .status(404)
        .json({ success: false, message: "Deposit not found" });
    }

    const user = await User.findById(deposit.userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // 🔁 ROLLBACK IF APPROVED
    if (deposit.status === "approved") {
      user.summary.depositIncome =
        (user.summary.depositIncome || 0) - deposit.amount;

      if (user.summary.depositIncome < 0) {
        user.summary.depositIncome = 0;
      }

      await user.save();
      await updateUserSummary(user._id);
    }

    await deposit.deleteOne();

    res.json({
      success: true,
      message: "🗑️ Deposit deleted successfully",
    });
  } catch (err) {
    console.error("Delete Deposit Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
