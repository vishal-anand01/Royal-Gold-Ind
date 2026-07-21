const Withdrawal = require("../models/Withdrawal");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const updateUserSummary = require("../utils/calcSummary");

// Notification
const Notification = require("../models/Notification");
const { sendAdminNotification } = require("../socket");

// ⭐ USER — Create Withdrawal Request
exports.requestWithdrawal = async (req, res) => {
  try {
    const {
      amount,
      amountType,
      transactionPassword,
      notes,
      withdrawalMethod,
      bankDetails,
      walletAddress,
    } = req.body;

    const userId = req.user.id;

    if (!amount || amount <= 0)
      return res.status(400).json({ message: "Invalid withdrawal amount" });

    if (!withdrawalMethod)
      return res.status(400).json({ message: "Withdrawal method required" });

    // Fetch user with transactionPassword
    const user = await User.findById(userId).select("+transactionPassword");
    if (!user) return res.status(404).json({ message: "User not found" });

    // Verify transaction password
    const isMatch = await bcrypt.compare(
      transactionPassword,
      user.transactionPassword || ""
    );
    if (!isMatch)
      return res.status(400).json({ message: "Invalid Transaction Password" });

    // ⭐ Check wallet source
    let fromWalletType =
      withdrawalMethod === "GOLD_WALLET"
        ? "goldIncomeWallet"
        : "incomeWallet";

    // ⭐ Create withdrawal object
    const withdrawal = new Withdrawal({
      userId,
      amount,
      amountType,
      notes,
      withdrawalMethod,
      fromWalletType,
      walletAddress:
        withdrawalMethod === "USDT_BEP20" ||
        withdrawalMethod === "USDT_TRC20"
          ? walletAddress
          : undefined,
      bankDetails: withdrawalMethod === "BANK" ? bankDetails : undefined,
      status: "pending",
    });

    await withdrawal.save();
    await updateUserSummary(userId);

    // Notification
    const note = await Notification.create({
      userId: user._id,
      title: "New Withdrawal Request",
      message: `${user.fullName} (${user.username}) requested a withdrawal of ${amountType === "GOLD" ? amount + " g" : "$" + amount}`,
      type: "withdraw",
      meta: {
        withdrawalId: withdrawal._id,
        method: withdrawalMethod,
        amount,
        amountType,
      },
    });

    sendAdminNotification({
      _id: note._id,
      title: note.title,
      message: note.message,
      type: note.type,
      user: user.fullName,
      createdAt: note.createdAt,
    });

    res.status(201).json({
      message: "✅ Withdrawal request submitted successfully.",
      withdrawal,
    });
  } catch (err) {
    console.error("Withdrawal Error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// ⭐ USER — Get History
exports.getMyWithdrawals = async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(withdrawals);
  } catch (err) {
    console.error("Get Withdrawals Error:", err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// ⭐ ADMIN — Get All Withdrawals
exports.getAllWithdrawals = async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find()
      .populate("userId", "fullName username email")
      .sort({ createdAt: -1 });

    res.json(withdrawals);
  } catch (err) {
    console.error("Admin Withdrawals Error:", err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// ⭐ ADMIN — Update Status
exports.updateWithdrawalStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const withdrawal = await Withdrawal.findById(id);
    if (!withdrawal)
      return res.status(404).json({ message: "Withdrawal record not found." });

    const user = await User.findById(withdrawal.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const prevStatus = withdrawal.status;

    // APPROVE
    if (prevStatus !== "approved" && status === "approved") {
      if (withdrawal.fromWalletType === "goldIncomeWallet") {
        if ((user.wallets.goldIncomeWallet || 0) < withdrawal.amount) {
          return res.status(400).json({ message: "Insufficient Gold Wallet" });
        }

        user.wallets.goldIncomeWallet -= withdrawal.amount;
      } else {
        if ((user.summary?.totalIncome || 0) < withdrawal.amount) {
          return res.status(400).json({ message: "Insufficient Balance" });
        }

        user.summary.totalIncome -= withdrawal.amount;
      }

      withdrawal.status = "approved";
      withdrawal.processedAt = new Date();

      await Promise.all([withdrawal.save(), user.save()]);
      await updateUserSummary(user._id);
    }

    // REJECT / REFUND
    if (prevStatus === "approved" && (status === "pending" || status === "rejected")) {
      if (withdrawal.fromWalletType === "goldIncomeWallet") {
        user.wallets.goldIncomeWallet += withdrawal.amount;
      } else {
        user.summary.totalIncome += withdrawal.amount;
      }

      withdrawal.status = status;
      withdrawal.processedAt = new Date();

      await Promise.all([withdrawal.save(), user.save()]);
      await updateUserSummary(user._id);
    }

    res.json({
      message: `Status updated: ${prevStatus} → ${status}`,
      withdrawal,
    });
  } catch (err) {
    console.error("Update Withdrawal Error:", err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// ⭐ ADMIN — Delete
exports.deleteWithdrawal = async (req, res) => {
  try {
    const { id } = req.params;
    const withdrawal = await Withdrawal.findByIdAndDelete(id);

    if (!withdrawal)
      return res.status(404).json({ message: "Withdrawal not found" });

    res.json({ message: "Withdrawal request deleted successfully" });
  } catch (err) {
    console.error("Delete Withdrawal Error:", err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
