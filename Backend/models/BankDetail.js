const mongoose = require("mongoose");

const bankDetailSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  holderName: { type: String, required: true },
  bankName: { type: String, required: true },
  ifsc: { type: String, required: true },
  accountNumber: { type: String, required: true },
  panNumber: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }, // ✅---
}, { timestamps: true });

module.exports = mongoose.model("BankDetail", bankDetailSchema);
