const Notification = require("../models/Notification");

// ✅ GET all notifications (Admin)
exports.getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .populate("userId", "fullName username email contactNumber country");
    res.json(notifications);
  } catch (err) {
    console.error("Get Notifications Error:", err);
    res.status(500).json({ message: "Error fetching notifications" });
  }
};

// ✅ PUT: mark a single notification as read
exports.markRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    console.error("Mark Read Error:", err);
    res.status(500).json({ message: "Failed to mark as read" });
  }
};

// ✅ PUT: mark all notifications as read
exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    console.error("Mark All Read Error:", err);
    res.status(500).json({ message: "Failed to mark all as read" });
  }
};
