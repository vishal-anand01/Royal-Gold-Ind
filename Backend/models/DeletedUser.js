const mongoose = require("mongoose");

const deletedUserSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  username: { type: String, required: true },
  fullName: { type: String },
  email: { type: String },
  contactNumber: { type: String },
  country: { type: String },
  profileImage: { type: String },
  referralId: { type: String },

  summary: { type: Object },
  wallets: { type: Object },

  deletedAt: { type: Date, default: Date.now },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  relatedData: {
    bankDetails: { type: Array, default: [] },
    withdrawals: { type: Array, default: [] },
    transfers: { type: Array, default: [] },
  },
});

module.exports = mongoose.model("DeletedUser", deletedUserSchema);
