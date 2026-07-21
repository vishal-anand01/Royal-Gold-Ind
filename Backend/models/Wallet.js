const mongoose = require("mongoose");

const WalletSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    walletType: {
      type: String,
      enum: ["USDT.BEP20", "TLC"],
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "active"], // ✅ active add kar diya
      default: "active",
    }

  },
  { timestamps: true }
);

module.exports = mongoose.model("Wallet", WalletSchema);
