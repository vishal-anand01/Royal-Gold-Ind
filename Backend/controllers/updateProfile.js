const User = require("../models/User");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const getBaseUrl = require("../utils/getBaseUrl");

// ✅ Ensure uploads folder exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// ✅ Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extName = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimeType = allowedTypes.test(file.mimetype);
    if (extName && mimeType) {
      cb(null, true);
    } else {
      cb(new Error("Only images (jpeg, jpg, png, webp) are allowed"));
    }
  },
}).single("profileImage");

// ✅ Update profile controller
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, contactNumber, country } = req.body;

    let updateData = { fullName, contactNumber, country };

    if (req.file) {
      const user = await User.findById(userId);

      // Delete old image if exists
      if (user?.profileImage) {
        const oldImagePath = path.join(uploadDir, user.profileImage);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      // Store only filename in DB
      updateData.profileImage = req.file.filename;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
    }).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        ...updatedUser.toObject(),
        profileImage: updatedUser.profileImage
          ? `${getBaseUrl(req)}/uploads/${updatedUser.profileImage}`
          : null,
      },
    });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ message: "Error updating profile" });
  }
};

module.exports = { upload, updateProfile };
