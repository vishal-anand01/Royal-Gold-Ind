const mongoose = require("mongoose");
const Transfer = require("../models/Transfer");
const User = require("../models/User");
const updateUserSummary = require("../utils/calcSummary");

const Notification = require("../models/Notification");
const { sendAdminNotification } = require("../socket");

// ✅ Get all users (dropdown for sender)
exports.getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const users = await User.find(
      { _id: { $ne: currentUserId } },
      "fullName username referredBy userId"
    ).lean();
    res.json(users);
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};


// ✅ Request transfer (user → user)
exports.requestTransfer = async (req, res) => {
  try {
    const { toUserId, amount } = req.body;
    const fromUserId = req.user.id;

    if (!toUserId || !amount || amount <= 0)
      return res.status(400).json({ message: "Invalid transfer details" });

    if (fromUserId.toString() === toUserId.toString())
      return res.status(400).json({ message: "You cannot transfer to yourself" });

    const fromSummary = await updateUserSummary(fromUserId);
    if (!fromSummary || fromSummary.totalIncome < amount)
      return res.status(400).json({ message: "Insufficient balance" });

    const fromUser = await User.findById(fromUserId).select("username fullName");
    const toUser = await User.findById(toUserId).select("username fullName");
    if (!fromUser || !toUser)
      return res.status(404).json({ message: "User not found" });

    // ✅ Create Transfer
    const transfer = await Transfer.create({
      fromUser: fromUserId,
      toUser: toUserId,
      fromUserName: fromUser.fullName,
      fromUserEmail: fromUser.username,
      toUserName: toUser.fullName,
      toUserEmail: toUser.username,
      amount,
      status: "pending",
    });

    // ✅ Create Notification for Admin
    const note = await Notification.create({
      userId: fromUser._id,
      title: "New Transfer Request",
      message: `${fromUser.fullName} (${fromUser.username}) sent $${amount} to ${toUser.fullName} (${toUser.username}).`,
      type: "transfer",
      meta: {
        transferId: transfer._id,
        from: { name: fromUser.fullName, email: fromUser.username },
        to: { name: toUser.fullName, email: toUser.username },
        amount,
        status: "pending",
      },
    });

    // ✅ Send Real-Time Notification to Admin
    sendAdminNotification({
      _id: note._id,
      title: note.title,
      message: note.message,
      type: note.type,
      user: fromUser.fullName,
      createdAt: note.createdAt,
    });

    res.json({ message: "Transfer request submitted successfully", transfer });
  } catch (err) {
    console.error("❌ Transfer request error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};


// ✅ User transfer history
exports.getUserTransfers = async (req, res) => {
  try {
    const userId = req.user.id;
    const transfers = await Transfer.find({
      $or: [{ fromUser: userId }, { toUser: userId }],
    })
      .populate("fromUser", "fullName username")
      .populate("toUser", "fullName username")
      .sort({ createdAt: -1 });

    res.json(transfers);
  } catch (err) {
    console.error("User transfers fetch error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Admin approves transfer
exports.approveTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const transfer = await Transfer.findById(id);
    if (!transfer || transfer.status !== "pending")
      return res.status(404).json({ message: "Transfer not found or already processed" });

    const fromUser = await User.findById(transfer.fromUser);
    const toUser = await User.findById(transfer.toUser);
    if (!fromUser || !toUser)
      return res.status(404).json({ message: "Users not found" });

    const fromSummary = await updateUserSummary(fromUser._id);
    if (fromSummary.totalIncome < transfer.amount)
      return res.status(400).json({ message: "Sender has insufficient balance" });

    fromUser.summary.totalTransferSent =
      (fromUser.summary.totalTransferSent || 0) + transfer.amount;
    toUser.summary.totalTransferReceived =
      (toUser.summary.totalTransferReceived || 0) + transfer.amount;

    await fromUser.save();
    await toUser.save();
    await updateUserSummary(fromUser._id);
    await updateUserSummary(toUser._id);

    transfer.status = "approved";
    transfer.approvedAt = new Date();
    await transfer.save();

    res.json({ message: "Transfer approved successfully", transfer });
  } catch (err) {
    console.error("Approve transfer error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Reject transfer
exports.rejectTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const transfer = await Transfer.findById(id);
    if (!transfer || transfer.status !== "pending")
      return res.status(404).json({ message: "Transfer not found or already processed" });

    transfer.status = "rejected";
    transfer.rejectedAt = new Date();
    await transfer.save();

    res.json({ message: "Transfer rejected successfully", transfer });
  } catch (err) {
    console.error("Reject transfer error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Admin views all transfers
exports.getAllTransfers = async (req, res) => {
  try {
    const transfers = await Transfer.find()
      .populate("fromUser", "fullName username")
      .populate("toUser", "fullName username")
      .sort({ createdAt: -1 });
    res.json(transfers);
  } catch (err) {
    console.error("All transfers fetch error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};


// ✅ Admin pending transfers
exports.getPendingTransfers = async (req, res) => {
  try {
    const transfers = await Transfer.find({ status: "pending" })
      .populate("fromUser", "fullName username")
      .populate("toUser", "fullName username")
      .sort({ createdAt: -1 });

    res.json(transfers);
  } catch (err) {
    console.error("Pending transfers fetch error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};