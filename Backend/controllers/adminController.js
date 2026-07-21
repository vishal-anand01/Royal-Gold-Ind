const User = require("../models/User");
const BankDetail = require("../models/BankDetail");
const Wallet = require("../models/Wallet");
const Subscription = require("../models/Subscription");
const Withdrawal = require("../models/Withdrawal");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const DeletedUser = require("../models/DeletedUser");
const Transfer = require("../models/Transfer");
const getBaseUrl = require("../utils/getBaseUrl");

// 📂 Ensure uploads folder exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// 🖼 Multer config for profile images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const valid =
      allowed.test(file.mimetype) &&
      allowed.test(path.extname(file.originalname).toLowerCase());
    if (valid) cb(null, true);
    else cb(new Error("Only images (jpeg, jpg, png, webp) are allowed"));
  },
}).single("profileImage");

// ======================
// 🟢 Admin Dashboard Stats
// ======================
exports.getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newUsersToday = await User.countDocuments({
      role: "user",
      createdAt: { $gte: today },
    });

    const countries = await User.distinct("country", { role: "user" });
    const countriesRepresented = countries.length;

    const mostCommonAgg = await User.aggregate([
      { $match: { role: "user" } },
      { $group: { _id: "$country", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]);
    const mostCommonCountry = mostCommonAgg[0]?._id || "N/A";

    // last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });

    const userGrowth = await Promise.all(
      last7Days.map(async (day) => {
        const nextDay = new Date(day);
        nextDay.setDate(day.getDate() + 1);
        const count = await User.countDocuments({
          role: "user",
          createdAt: { $gte: day, $lt: nextDay },
        });
        return { date: day.toISOString().split("T")[0], count };
      })
    );

    const distributionAgg = await User.aggregate([
      { $match: { role: "user" } },
      { $group: { _id: "$country", count: { $sum: 1 } } },
    ]);
    const userDistribution = distributionAgg.map((item) => ({
      country: item._id,
      count: item.count,
    }));

    // ✅ Consider users active if logged in within the last 1 hour
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 1 * 60 * 60 * 1000); // 1 hour ago

    const activeUsers = await User.countDocuments({
      role: "user",
      lastLogin: { $exists: true, $ne: null, $gte: oneHourAgo },
    });

    const inactiveUsers = totalUsers - activeUsers;

    const growthRate =
      totalUsers > 0 ? ((newUsersToday / totalUsers) * 100).toFixed(2) : 0;

    const recentUsersRaw = await User.find({ role: "user" })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("fullName username contactNumber country createdAt profileImage");

    const recentUsers = recentUsersRaw.map((u) => ({
      _id: u._id,
      fullName: u.fullName,
      email: u.username,
      country: u.country,
      mobile: u.contactNumber,
      createdAt: u.createdAt,
      profilePic: u.profileImage
        ? `${getBaseUrl(req)}/uploads/${u.profileImage}`
        : null,
    }));

    // ======================
    // 🟢 Total Available Balance across all users
    // ======================
    const users = await User.find({ role: "user" }).select(
      "summary.totalIncome"
    );

    const totalAvailableBalance = users.reduce(
      (sum, u) => sum + (u.summary?.totalIncome || 0),
      0
    );

    // ✅ Monthly Available Balance Trend (real data)
    const balanceTrendAgg = await User.aggregate([
      { $match: { role: "user" } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          total: { $sum: "$summary.totalIncome" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const availableBalanceTrend = balanceTrendAgg.map((b) => ({
      month: `${b._id.year}-${String(b._id.month).padStart(2, "0")}`,
      total: b.total,
    }));

    const totalPayments = await Subscription.countDocuments({
      status: "success",
    });

    const userPaymentsAgg = await Subscription.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]);

    let singlePaymentUsers = 0,
      multiPaymentUsers = 0;
    userPaymentsAgg.forEach((u) => {
      if (u.count === 1) singlePaymentUsers++;
      else if (u.count > 1) multiPaymentUsers++;
    });

    // ✅ Monthly aggregation
    const paymentTrendAgg = await Subscription.aggregate([
      { $match: { status: "success" } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const paymentTrend = paymentTrendAgg.map((p) => ({
      date: `${p._id.year}-${String(p._id.month).padStart(2, "0")}`, // YYYY-MM
      amount: p.total,
    }));

    // ✅ Approved Withdrawals Total + Monthly Trend
    const withdrawalAgg = await Withdrawal.aggregate([
      { $match: { status: "approved" } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const withdrawalTrend = withdrawalAgg.map((w) => ({
      month: `${w._id.year}-${String(w._id.month).padStart(2, "0")}`,
      total: w.total,
    }));

    const totalWithdrawalsAgg = await Withdrawal.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalWithdrawnAmount = totalWithdrawalsAgg[0]?.total || 0;

    res.json({
      // Users
      totalUsers,
      newUsersToday,
      countriesRepresented,
      mostCommonCountry,
      userGrowth,
      userDistribution,
      activeUsers,
      inactiveUsers,
      growthRate,
      recentUsers,

      // Payments
      totalAvailableBalance,
      availableBalanceTrend,
      totalPayments,
      singlePaymentUsers,
      multiPaymentUsers,
      paymentTrend,

      // ✅ Withdrawals
      totalWithdrawnAmount,
      withdrawalTrend,
    });
  } catch (err) {
    console.error("Error in getAdminStats:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// PUT /user/update-last-login
exports.updateLastLogin = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { lastLogin: new Date() });
    res.json({ success: true });
  } catch (err) {
    console.error("Error updating last login:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ======================
// 👥 Users CRUD
// ======================

// Get all users with pagination & search
exports.getAllUsers = async (req, res) => {
  try {
    const { search = "", page = 1, limit = 10 } = req.query;
    const query = {
      $or: [
        { fullName: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
      ],
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select("-password -__v")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const formattedUsers = users.map((u) => ({
      ...u.toObject(),
      profileImage: u.profileImage
        ? `${getBaseUrl(req)}/uploads/${u.profileImage}`
        : null,
    }));

    res.json({ users: formattedUsers, total });
  } catch (err) {
    console.error("Error in getAllUsers:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// Update user (with optional profile image)
exports.updateUser = [
  upload,
  async (req, res) => {
    try {
      const { id } = req.params;
      const updates = { ...req.body };

      if (req.file) {
        const user = await User.findById(id);
        if (user?.profileImage) {
          const oldPath = path.join(uploadDir, user.profileImage);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        updates.profileImage = req.file.filename;
      }

      const updatedUser = await User.findByIdAndUpdate(id, updates, {
        new: true,
      }).select("-password -__v");
      if (!updatedUser)
        return res.status(404).json({ message: "User not found" });

      res.json({
        message: "User updated successfully",
        user: {
          ...updatedUser.toObject(),
          profileImage: updatedUser.profileImage
            ? `${getBaseUrl(req)}/uploads/${updatedUser.profileImage}`
            : null,
        },
      });
    } catch (err) {
      console.error("Error updating user:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },
];

// ✅ DELETE USER (Final)
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;
    const user = await User.findById(id);

    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    // 🧠 Check if this user is already archived in DeletedUser
    const alreadyDeleted = await DeletedUser.findOne({
      username: user.username,
    });
    if (alreadyDeleted) {
      // prevent double archive
      await User.findByIdAndDelete(id);
      return res.json({
        success: true,
        message: "User already archived. Removed duplicate active record.",
      });
    }

    // 🧾 Fetch related data before deleting
    const bankDetails = await BankDetail.find({ userId: id }).lean();
    const withdrawals = await Withdrawal.find({ userId: id }).lean();

    const transfersRaw = await Transfer.find({
      $or: [{ fromUser: id }, { toUser: id }],
    }).lean();

    const transfers = transfersRaw.map((t) => ({
      ...t,
      fromUserName: t.fromUserName || t.fromUser?.fullName || null,
      toUserName: t.toUserName || t.toUser?.fullName || null,
    }));

    // ✅ Archive into DeletedUser (only once)
    await DeletedUser.create({
      userId: user.userId,
      username: user.username, // keep original email only
      fullName: user.fullName,
      email: user.username,
      contactNumber: user.contactNumber,
      country: user.country,
      profileImage: user.profileImage
        ? `${getBaseUrl(req)}/uploads/${user.profileImage}`
        : null,

      referredBy: user.referredBy,
      summary: user.summary,
      wallets: user.wallets,
      deletedBy: adminId,
      relatedData: { bankDetails, withdrawals, transfers },
    });

    // ✅ Mark transfers before deleting
    await Transfer.updateMany(
      { $or: [{ fromUser: id }, { toUser: id }] },
      { $set: { note: "Deleted user involved" } }
    );

    // ✅ Finally delete actual user
    await User.findByIdAndDelete(id);

    return res.json({
      success: true,
      message: "User deleted & archived successfully",
    });
  } catch (err) {
    console.error("Delete User Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
      error: err.message,
    });
  }
};
