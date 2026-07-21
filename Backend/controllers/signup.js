// controllers/authController.js
const bcrypt = require("bcrypt");
const User = require("../models/User");
const Counter = require("../models/Counter");

/* ============================================================
   ✅ CHECK EMAIL EXISTS 
   (used on signup page to prevent duplicate accounts)
==============================================================*/
exports.checkEmailExists = async (req, res) => {
  const { email } = req.body;

  if (!email)
    return res.status(400).json({ exists: false, message: "Email is required" });

  try {
    const user = await User.findOne({ username: email });
    if (user) return res.json({ exists: true });

    return res.json({ exists: false });
  } catch (err) {
    console.error("❌ Email check error:", err.message);
    return res.status(500).json({ exists: false, message: "Server error" });
  }
};



/* ============================================================
   ⭐ FINAL SIGNUP WITH FULL REFERRAL SYSTEM
==============================================================*/
exports.signup = async (req, res) => {
  const {
    fullName,
    country,
    contactNumber,
    email,
    password,
    referredBy: bodyReferral,
    role = "user",
  } = req.body;

  // Referral from URL → /signup?ref=RGI2
  const urlReferral = req.query?.ref || null;

  // FINAL referral source → priority: body → url → none
  const referredBy = bodyReferral || urlReferral || "";

  // Basic validation
  if (!fullName || !country || !contactNumber || !email || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    // Check existing user
    const existingUser = await User.findOne({ username: email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered." });
    }

    // ⭐ Validate referral ID if provided
    if (referredBy) {
      const validRef = await User.findOne({ userId: referredBy });
      if (!validRef) {
        return res
          .status(400)
          .json({ message: "Invalid Referral ID. Please check again." });
      }
    }

    // Generate unique incremental userId: RGI{n}
    const counter = await Counter.findOneAndUpdate(
      { name: "userId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const uniqueUserId = `RGI${counter.seq}`;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ⭐ Create new user with referral saved
    const newUser = new User({
      userId: uniqueUserId,
      fullName,
      country,
      contactNumber,
      referredBy, // <-- THIS IS IMPORTANT
      username: email,
      password: hashedPassword,
      role,
      sessionId: null,
    });

    await newUser.save();

    // ⭐ Referral update logic (referrer user update)
    if (referredBy) {
      const refUser = await User.findOne({ userId: referredBy });

      if (refUser) {
        refUser.referralsCount += 1;

        if (!Array.isArray(refUser.referredUsers))
          refUser.referredUsers = [];

        refUser.referredUsers.push(newUser._id);

        await refUser.save();
      }
    }


    /* ============================================================
      📢 SEND ADMIN NOTIFICATION
    ===============================================================*/
    try {
      const Notification = require("../models/Notification");
      const { sendAdminNotification } = require("../socket");

      const note = await Notification.create({
        userId: newUser._id,
        title: "New User Registered",
        message: `${newUser.fullName} (${newUser.username}) signed up.`,
        type: "signup",
        meta: {
          userId: newUser._id,
          userUniqueId: newUser.userId,
          referredBy: newUser.referredBy || "None",
        },
      });

      if (typeof sendAdminNotification === "function") {
        sendAdminNotification({
          _id: note._id,
          title: note.title,
          message: note.message,
          type: note.type,
          user: newUser.fullName,
          createdAt: note.createdAt,
        });
      }
    } catch (err) {
      console.error("⚠️ Notification Send Failed:", err);
    }


    /* ============================================================
      🎉 SUCCESS RESPONSE
    ===============================================================*/
    return res.status(201).json({
      message: "Signup successful",
      user: {
        userId: newUser.userId,
        fullName: newUser.fullName,
        email: newUser.username,
        referredBy: newUser.referredBy || "",
      },
    });

  } catch (err) {
    console.error("❌ Signup error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
