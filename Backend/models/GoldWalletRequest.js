const mongoose = require("mongoose");

const goldWalletRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amountUSD: { type: Number, required: true },
  goldGrams: { type: Number, required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  approvedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("GoldWalletRequest", goldWalletRequestSchema);
