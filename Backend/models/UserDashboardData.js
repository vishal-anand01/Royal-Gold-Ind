const mongoose = require("mongoose");

const UserDashboardDataSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },

  summary: {  // wrap all summary fields inside this
    levelIncome: { type: Number, default: 0 },
    compoundingIncome: { type: Number, default: 0 },
    clubIncome: { type: Number, default: 0 },
    matchingIncome: { type: Number, default: 0 },
    stakingMatchingIncome: { type: Number, default: 0 },
    ibIncome: { type: Number, default: 0 },
    achievementIncome: { type: Number, default: 0 },
    tradingProfitIncome: { type: Number, default: 0 },
    rewardIncome: { type: Number, default: 0 },
    stakingIncome: { type: Number, default: 0 },
    totalIncome: { type: Number, default: 0 },
    totalWithdrawal: { type: Number, default: 0 },
  },

  wallets: [
    { type: { type: String }, amount: { type: Number, default: 0 } },
  ],
}, { timestamps: true });


module.exports = mongoose.model("UserDashboardData", UserDashboardDataSchema);
