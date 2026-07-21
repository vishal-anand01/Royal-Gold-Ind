const User = require("../models/User");
const updateUserSummary = require("../utils/calcSummary");
const getBaseUrl = require("../utils/getBaseUrl");

// ================= USER DASHBOARD =================
exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const updatedSummary = await updateUserSummary(userId);

    const freshUser = await User.findById(userId).lean(); // ← NEW Important line

    const walletArray = Object.entries(freshUser.wallets || {}).map(
      ([type, amount]) => ({
        type,
        amount,
      })
    );

    res.json({
      user: {
        fullName: user.fullName,
        referredBy: user.referredBy,
        username: user.username,
        userId: user.userId,
        profileImage: user.profileImage
          ? `${getBaseUrl(req)}/uploads/${user.profileImage}`
          : null,
      },
      summary: updatedSummary,
      wallets: walletArray, // ✅ send array
    });
  } catch (err) {
    console.error("Dashboard fetch error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ================= ADMIN DASHBOARD (VIEW) =================
exports.getDashboardDataByAdmin = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const updatedSummary = await updateUserSummary(userId);

    const freshUser = await User.findById(userId).lean(); // ← NEW Important line

    const walletArray = Object.entries(freshUser.wallets || {}).map(
      ([type, amount]) => ({
        type,
        amount,
      })
    );

    res.json({
      user: {
        fullName: user.fullName,
        referredBy: user.referredBy,
        username: user.username,
        userId: user.userId,
        profileImage: user.profileImage
          ? `${getBaseUrl(req)}/uploads/${user.profileImage}`
          : null,
      },
      summary: updatedSummary,
      wallets: walletArray, // ✅ always send array format
    });
  } catch (err) {
    console.error("Admin dashboard fetch error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ================= ADMIN DASHBOARD (UPDATE) =================
exports.updateDashboardDataByAdmin = async (req, res) => {
  try {
    const userId = req.params.id;
    const { summary, wallets } = req.body;

    // ✅ Convert array back to object before saving
    const walletsObj = (wallets || []).reduce((acc, item) => {
      acc[item.type] = Number(item.amount) || 0;
      return acc;
    }, {});

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        summary: { ...summary },
        wallets: walletsObj,
      },
      { new: true }
    );

    const updatedSummary = await updateUserSummary(userId);

    // ✅ convert back for frontend
    const walletArray = Object.entries(updatedUser.wallets || {}).map(
      ([type, amount]) => ({
        type,
        amount,
      })
    );

    res.json({
      message: "Dashboard updated successfully",
      summary: updatedSummary,
      wallets: walletArray,
    });
  } catch (err) {
    console.error("Admin dashboard update error:", err);
    res.status(500).json({ message: "Update failed" });
  }
};
