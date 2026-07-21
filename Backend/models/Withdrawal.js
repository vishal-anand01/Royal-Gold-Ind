const mongoose = require("mongoose");

const WithdrawalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    walletId: { type: mongoose.Schema.Types.ObjectId, ref: "Wallet" },

    amount: {
      type: Number,
      required: true,
      min: [1, "Withdrawal amount must be greater than 0"],
    },

    amountType: {
      type: String,
      enum: ["USD", "GOLD"],
      default: "USD",
    },

    notes: { type: String, trim: true },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    processedAt: { type: Date },

    withdrawalMethod: {
      type: String,
      enum: ["USDT_BEP20", "USDT_TRC20", "BANK", "GOLD_WALLET"],
      required: true,
    },

    fromWalletType: {
      type: String,
      enum: ["incomeWallet", "goldIncomeWallet"],
      default: "incomeWallet",
    },

    // ⭐ Added for USDT Withdrawals
    walletAddress: { type: String, trim: true },

    // ⭐ Bank Transfer Details
    bankDetails: {
      accountHolderName: { type: String, trim: true },
      bankName: { type: String, trim: true },
      accountNumber: { type: String, trim: true },
      ifscCode: { type: String, trim: true },
      branchName: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Withdrawal", WithdrawalSchema);
