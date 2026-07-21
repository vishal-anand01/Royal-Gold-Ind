// models/User.js
const mongoose = require("mongoose");
const Transfer = require("./Transfer");
const DeletedUser = require("./DeletedUser");

const userSchema = new mongoose.Schema(
  {
    userId: { type: String, unique: true },

    fullName: { type: String, required: true },
    country: { type: String, required: true },
    contactNumber: { type: String, required: true },

    // ⭐ Who referred this user (RGI2, RGI5 ...)
    referredBy: { type: String, default: "" },

    username: { type: String, required: true, unique: true }, // email
    password: { type: String, required: true },

    role: { type: String, enum: ["admin", "user"], default: "user" },
    sessionId: { type: String, default: null },
    profileImage: { type: String, default: "" },

    transactionPassword: { type: String, default: null, select: false },
    securityQuestion: { type: String, default: "" },
    securityAnswer: { type: String, default: "" },

    lastLogin: { type: Date, default: null },

    summary: {
      miningInvestment: { type: Number, default: 0 },
      miningCompoundingInvestment: { type: Number, default: 0 },
      miningProfit: { type: Number, default: 0 },
      giftRewardsEarns: { type: Number, default: 0 },
      depositIncome: { type: Number, default: 0 },

      totalIncome: { type: Number, default: 0 },
      totalWithdrawal: { type: Number, default: 0 },
      totalTransferSent: { type: Number, default: 0 },
      totalTransferReceived: { type: Number, default: 0 },
    },

    // Gold wallet
    wallets: {
      goldIncomeWallet: { type: Number, default: 0 },
    },

    // ⭐ Referral tracking
    referralsCount: { type: Number, default: 0 },
    referredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// ⭐ Cascade delete (kept same but updated referral field)
userSchema.pre("findOneAndDelete", async function (next) {
  const userId = this.getQuery()["_id"];
  try {
    const user = await mongoose.model("User").findById(userId).lean();
    if (!user) return next();

    const DeletedUserModel = mongoose.model("DeletedUser");

    const bankDetails = await require("./BankDetail").find({ userId }).lean();
    const withdrawals = await require("./Withdrawal").find({ userId }).lean();
    const transfers = await Transfer.find({
      $or: [{ fromUser: userId }, { toUser: userId }],
    }).lean();

    await DeletedUserModel.create({
      userId: user.userId,
      username: user.username,
      fullName: user.fullName,
      contactNumber: user.contactNumber,
      country: user.country,
      profileImage: user.profileImage,
      referredBy: user.referredBy,
      role: user.role,
      summary: user.summary,
      wallets: user.wallets,
      referralsCount: user.referralsCount,
      referredUsers: user.referredUsers,
      deletedBy: this.options?.deletedBy || null,
      relatedData: { bankDetails, withdrawals, transfers },
    });

    const newEmail = user.username.replace("@", `+deleted-${Date.now()}@`);
    await mongoose
      .model("User")
      .updateOne({ _id: userId }, { $set: { username: newEmail } });

    await Transfer.updateMany(
      { fromUser: userId },
      {
        $set: {
          fromUserName: `${user.fullName} (deleted user)`,
          fromUserEmail: `${user.username} (deleted)`,
        },
      }
    );

    await Transfer.updateMany(
      { toUser: userId },
      {
        $set: {
          toUserName: `${user.fullName} (deleted user)`,
          toUserEmail: `${user.username} (deleted)`,
        },
      }
    );

    await require("./BankDetail").deleteMany({ userId });
    await require("./Wallet").deleteMany({ user: userId });
    await require("./UserDashboardData").deleteMany({ user: userId });
    await require("./Withdrawal").deleteMany({ userId });
    await require("./Subscription").deleteMany({ userId });

    next();
  } catch (err) {
    console.error("Cascade delete failed:", err);
    next(err);
  }
});

module.exports = mongoose.model("User", userSchema);
