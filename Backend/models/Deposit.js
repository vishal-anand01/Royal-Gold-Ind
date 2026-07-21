const mongoose = require("mongoose");

const DepositSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    amountType: {
      type: String,
      enum: ["USD", "INR"],
      default: "USD",
    },

    depositMethod: {
      type: String,
      enum: ["BANK", "USDT_BEP20", "USDT_TRC20"],
      required: true,
    },

    walletAddress: {
      type: String,
      default: "",
      trim: true,
    },

    bankDetails: {
      accountHolderName: String,
      bankName: String,
      accountNumber: String,
      ifscCode: String,
      branchName: String,
    },

    notes: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },

    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    processedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Deposit", DepositSchema);
