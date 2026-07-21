const mongoose = require("mongoose");

/**
 * Transfer Schema
 * Stores all money transfer requests between users.
 * 
 * When any user is deleted:
 *  - fromUserName / toUserName will be marked as "(deleted user)"
 *  - fromUserEmail / toUserEmail are stored permanently
 * 
 * This ensures historical data always remains readable.
 */

const transferSchema = new mongoose.Schema({
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  // 🧠 Backup info (never lost even if user is deleted)
  fromUserName: { type: String, default: "" },
  fromUserEmail: { type: String, default: "" },
  toUserName: { type: String, default: "" },
  toUserEmail: { type: String, default: "" },

  amount: { type: Number, required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  note: { type: String, default: "" },

  createdAt: { type: Date, default: Date.now },
  approvedAt: { type: Date },
  rejectedAt: { type: Date },
});

// ✅ Auto-backup sender/receiver names & emails before saving
transferSchema.pre("save", async function (next) {
  try {
    if (!this.fromUserName || !this.fromUserEmail) {
      const from = await mongoose.model("User").findById(this.fromUser).select("fullName username").lean();
      if (from) {
        this.fromUserName = from.fullName;
        this.fromUserEmail = from.username;
      }
    }

    if (!this.toUserName || !this.toUserEmail) {
      const to = await mongoose.model("User").findById(this.toUser).select("fullName username").lean();
      if (to) {
        this.toUserName = to.fullName;
        this.toUserEmail = to.username;
      }
    }

    next();
  } catch (err) {
    console.error("Transfer pre-save error:", err);
    next(err);
  }
});

module.exports = mongoose.model("Transfer", transferSchema);
