const User = require("../models/User");
const Wallet = require("../models/Wallet");
const Withdrawal = require("../models/Withdrawal");
const BankDetail = require("../models/BankDetail");
const Subscription = require("../models/Subscription");

exports.globalSearch = async (req, res) => {
  try {
    const { q, role } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ success: true, results: [] });
    }

    let results = [];

    // Admin-specific search for Users
    if (role === "admin") {
      const users = await User.find({
        $or: [
          { fullName: { $regex: q, $options: "i" } },
          { username: { $regex: q, $options: "i" } },
          { contactNumber: { $regex: q, $options: "i" } },
        ],
      }).limit(5);

      results.push(
        ...users.map((u) => ({
          type: "User",
          label: `${u.fullName} (${u.username})`,
          path: `/admin/users/${u._id}`,
        }))
      );
    }

    // Wallets
    const wallets = await Wallet.find({
      address: { $regex: q, $options: "i" },
    }).limit(5);

    results.push(
      ...wallets.map((w) => ({
        type: "Wallet",
        label: `${w.walletType} - ${w.address}`,
        path: `/wallets/${w._id}`,
      }))
    );

    // Withdrawals
    const withdrawals = await Withdrawal.find({
      notes: { $regex: q, $options: "i" },
    }).limit(5);

    results.push(
      ...withdrawals.map((w) => ({
        type: "Withdrawal",
        label: `₹${w.amount} - ${w.status}`,
        path: `/withdrawals/${w._id}`,
      }))
    );

    // Bank Details
    const banks = await BankDetail.find({
      $or: [
        { holderName: { $regex: q, $options: "i" } },
        { bankName: { $regex: q, $options: "i" } },
        { accountNumber: { $regex: q, $options: "i" } },
      ],
    }).limit(5);

    results.push(
      ...banks.map((b) => ({
        type: "Bank Detail",
        label: `${b.holderName} - ${b.bankName}`,
        path: `/banks/${b._id}`,
      }))
    );

    // Subscriptions
    const subscriptions = await Subscription.find({
      $or: [
        { razorpayOrderId: { $regex: q, $options: "i" } },
        { razorpayPaymentId: { $regex: q, $options: "i" } },
        { status: { $regex: q, $options: "i" } },
        ...( !isNaN(q) ? [{ amount: Number(q) }] : [] )
      ],
    }).limit(5);

    results.push(
      ...subscriptions.map((s) => ({
        type: "Subscription",
        label: `₹${s.amount} - ${s.status}`,
        path: `/subscriptions/${s._id}`,
      }))
    );

    return res.json({ success: true, results });
  } catch (err) {
    console.error("🔴 Global Search Error:", err);
    return res.status(500).json({ success: false, message: "Search failed" });
  }
};
