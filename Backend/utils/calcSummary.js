const mongoose = require("mongoose");
const User = require("../models/User");
const Withdrawal = require("../models/Withdrawal");
const Transfer = require("../models/Transfer");

/**
 * 🔁 Recalculate & update user summary safely
 * This function is the SINGLE SOURCE OF TRUTH
 */
async function updateUserSummary(userId) {
  try {
    if (!userId) return null;

    const user = await User.findById(userId);
    if (!user) return null;

    const s = user.summary || {};

    /* =====================================================
     * 1️⃣ GROSS INCOME (ALL POSITIVE SOURCES)
     * ===================================================== */
    const grossIncome =
      (s.miningInvestment || 0) +
      (s.miningCompoundingInvestment || 0) +
      (s.miningProfit || 0) +
      (s.giftRewardsEarns || 0) +
      (s.depositIncome || 0); // ✅ DEPOSIT INCLUDED

    /* =====================================================
     * 2️⃣ TOTAL APPROVED WITHDRAWALS
     *    (Gold → USD conversion handled)
     * ===================================================== */
    const withdrawals = await Withdrawal.find({
      userId: new mongoose.Types.ObjectId(userId),
      status: "approved",
    }).lean();

    let totalWithdrawal = 0;

    for (const w of withdrawals) {
      if (w.fromWalletType === "goldIncomeWallet") {
        totalWithdrawal += Number(w.amount || 0) * 120; // GOLD → USD
      } else {
        totalWithdrawal += Number(w.amount || 0);
      }
    }

    /* =====================================================
     * 3️⃣ TOTAL TRANSFER SENT (APPROVED)
     * ===================================================== */
    const sentAgg = await Transfer.aggregate([
      {
        $match: {
          fromUser: new mongoose.Types.ObjectId(userId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    const totalTransferSent = Number(sentAgg[0]?.total || 0);

    /* =====================================================
     * 4️⃣ TOTAL TRANSFER RECEIVED (APPROVED)
     * ===================================================== */
    const receivedAgg = await Transfer.aggregate([
      {
        $match: {
          toUser: new mongoose.Types.ObjectId(userId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    const totalTransferReceived = Number(receivedAgg[0]?.total || 0);

    /* =====================================================
     * 5️⃣ FINAL AVAILABLE BALANCE FORMULA
     *
     * NOTE:
     * - Gold wallet NOT subtracted here
     * - Everything summary-driven
     * ===================================================== */
    const totalIncome =
      grossIncome -
      totalWithdrawal -
      totalTransferSent +
      totalTransferReceived;

    /* =====================================================
     * 6️⃣ SAVE UPDATED SUMMARY
     * ===================================================== */
    user.summary = {
      ...s,

      totalWithdrawal: Number(totalWithdrawal.toFixed(3)),
      totalTransferSent: Number(totalTransferSent.toFixed(3)),
      totalTransferReceived: Number(totalTransferReceived.toFixed(3)),
      totalIncome: Number(Math.max(totalIncome, 0).toFixed(3)), // never negative
    };

    await user.save();

    return user.summary;
  } catch (err) {
    console.error("❌ updateUserSummary error:", err);
    return null;
  }
}

module.exports = updateUserSummary;
