const DeletedUser = require("../models/DeletedUser");

// ✅ Fetch all deleted users
exports.getAllDeletedUsers = async (req, res) => {
  try {
    const users = await DeletedUser.find().sort({ deletedAt: -1 });
    res.json(users);
  } catch (err) {
    console.error("Error fetching deleted users:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Fetch single deleted user by ID
exports.getDeletedUserDetails = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "Missing ID" });

    const user = await DeletedUser.findById(id);
    if (!user) return res.status(404).json({ message: "Deleted user not found" });

    res.json(user);
  } catch (err) {
    console.error("Error fetching deleted user details:", err);
    res.status(500).json({ message: "Server error" });
  }
};
