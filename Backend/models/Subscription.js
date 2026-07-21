const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  status: { type: String, default: "pending" },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model("Subscription", subscriptionSchema);
