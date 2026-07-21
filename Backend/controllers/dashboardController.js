const jwt = require("jsonwebtoken");
const User = require("../models/User");
const moment = require("moment");
const getBaseUrl = require("../utils/getBaseUrl");

exports.getDashboardData = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ username: decoded.username });

    if (!user) return res.status(404).json({ message: "User not found" });

    // ✅ Add transactionPasswordSet flag
    const transactionPasswordSet = !!user.transactionPassword;

    // === User Info ===
    const userInfo = {
      fullName: user.fullName,
      username: user.username,
      role: user.role,
      contactNumber: user.contactNumber || null,
      country: user.country || null,
      referredBy: user.referredBy || null,
      createdAt: user.createdAt,
      profileImage: user.profileImage
        ? `${getBaseUrl(req)}/uploads/${user.profileImage}`
        : null,

      transactionPasswordSet, // ✅ New Flag
    };

    // === Dashboard Stats ===
    const allUsers = await User.find();

    const totalUsers = allUsers.length;

    const todayStart = moment().startOf("day");
    const newUsersToday = allUsers.filter((u) =>
      moment(u.createdAt).isSame(todayStart, "day")
    ).length;

    const countryCounts = {};
    allUsers.forEach((u) => {
      const country = u.country || "Unknown";
      countryCounts[country] = (countryCounts[country] || 0) + 1;
    });

    const countriesRepresented = Object.keys(countryCounts).length;
    const mostCommonCountry =
      Object.entries(countryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
      "N/A";

    const userGrowth = Array.from({ length: 7 })
      .map((_, i) => {
        const day = moment().subtract(i, "days").startOf("day");
        const count = allUsers.filter((u) =>
          moment(u.createdAt).isSame(day, "day")
        ).length;
        return {
          date: day.format("YYYY-MM-DD"),
          count,
        };
      })
      .reverse();

    const userDistribution = Object.entries(countryCounts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json({
      ...userInfo,
      totalUsers,
      newUsersToday,
      countriesRepresented,
      mostCommonCountry,
      userGrowth,
      userDistribution,
    });
  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
