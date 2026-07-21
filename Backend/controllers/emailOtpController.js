const nodemailer = require("nodemailer");
const User = require("../models/User");

// In-memory OTP store: { email: { otp, verified, expires } }
const otpStore = {};

// Utility to generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// ✅ STEP 1: SEND DIFFERENT OTPs TO OLD AND NEW EMAILS (gold & black theme)
exports.sendOtpToBoth = async (req, res) => {
  const { oldEmail, newEmail } = req.body;
  if (!oldEmail || !newEmail) {
    return res.status(400).json({ message: "Both emails are required." });
  }

  // ✅ Check if newEmail is already taken
  const existingUser = await User.findOne({ username: newEmail });
  if (existingUser) {
    return res.status(409).json({ message: "This email is already registered." });
  }

  const oldOtp = generateOtp();
  const newOtp = generateOtp();
  const expiry = Date.now() + 5 * 60 * 1000; // 5 minutes

  otpStore[oldEmail] = { otp: oldOtp, verified: false, expires: expiry };
  otpStore[newEmail] = { otp: newOtp, verified: false, expires: expiry };

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  // 🎨 Royal GoldInd Premium HTML Template
  const createOtpEmailHtml = (otp, type = "Account") => `
  <div style="font-family: 'Poppins', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 640px; margin: 30px auto; background: #0b0b0b; border-radius: 14px; overflow: hidden; color: #f5f5f5; box-shadow: 0 4px 25px rgba(212,175,55,0.25); border: 1px solid rgba(212,175,55,0.3);">
    
    <!-- Header -->
    <div style="text-align: center; background: linear-gradient(90deg, #b8860b, #ffcc00, #d4af37); padding: 35px 20px;">
      <img src="https://royalgoldind.com/assets/RoyalGoldInd-CjOjioNQ.png" alt="Royal GoldInd Logo" style="width: 110px; height: 110px; border-radius: 50%; background: #fff; padding: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.2);" />
      <h1 style="margin: 15px 0 5px; color: #000; font-size: 28px; font-weight: 800; letter-spacing: 1px;">Royal GoldInd</h1>
      <p style="margin: 0; color: #222; font-size: 15px; font-weight: 500;">${type} Verification</p>
    </div>

    <!-- Body -->
    <div style="padding: 35px 25px; text-align: center;">
      <p style="font-size: 17px; color: #e5e5e5; margin-bottom: 12px;">Dear Valued Member,</p>
      <p style="font-size: 15px; color: #d1d1d1; line-height: 1.7; max-width: 520px; margin: 0 auto;">
        Thank you for choosing <strong style="color:#ffd700;">Royal GoldInd</strong>.  
        To continue with your <strong>${type.toLowerCase()}</strong> process, please use the following secure One-Time Password (OTP):
      </p>

      <!-- OTP Box -->
      <div style="font-size: 34px; font-weight: 700; color: #000; background: linear-gradient(90deg, #ffd700, #f5d142, #d4af37); display: inline-block; padding: 16px 36px; border-radius: 10px; letter-spacing: 6px; margin: 28px 0; box-shadow: 0 4px 12px rgba(212,175,55,0.4);">
        ${otp}
      </div>

      <p style="margin-top: 10px; font-size: 13px; color: #ccc;">
        ⚠️ This OTP will expire in <strong>5 minutes</strong>. Please keep it confidential and do not share it with anyone.
      </p>

      <hr style="margin: 30px auto; width: 60%; border: none; border-top: 1px solid rgba(255,215,0,0.15);" />

      <p style="font-size: 14px; color: #aaa; line-height: 1.6;">
        Need assistance? Our team is here to help you with any questions about your account or verification.
      </p>

      <a href="https://royalgoldind.com" style="display: inline-block; margin-top: 15px; padding: 12px 28px; background: linear-gradient(90deg, #d4af37, #ffd700); color: #000; text-decoration: none; border-radius: 8px; font-weight: 600;">
        Visit Royal GoldInd
      </a>
    </div>

    <!-- Footer -->
    <div style="background: #111; padding: 18px; font-size: 12.5px; text-align: center; color: #aaa; border-top: 1px solid rgba(255,215,0,0.15);">
      <p style="margin: 0 0 8px;">Thank you for trusting <strong style="color:#d4af37;">Royal GoldInd</strong>.</p>
      <p style="margin: 0;">If you did not request this code, please ignore this email.</p>
      <p style="margin-top: 10px; font-size: 11.5px; color: #666;">© ${new Date().getFullYear()} Royal GoldInd. All Rights Reserved.<br/>
        <a href="https://royalgoldind.com/contact" style="color:#d4af37; text-decoration:none;">Contact Support</a> |
        <a href="https://royalgoldind.com" style="color:#d4af37; text-decoration:none;">royalgoldind.com</a>
      </p>
    </div>
  </div>
`;


  try {
    // Send OTP to old email
    await transporter.sendMail({
      to: oldEmail,
      subject: "🔐 Verify Your Old Email - Royal GoldInd",
      html: createOtpEmailHtml(oldOtp, "Old"),
      from: `"Royal GoldInd" <${process.env.EMAIL_USERNAME}>`
    });

    // Send OTP to new email
    await transporter.sendMail({
      to: newEmail,
      subject: "🔐 Verify Your New Email - Royal GoldInd",
      html: createOtpEmailHtml(newOtp, "New"),
      from: `"Royal GoldInd" <${process.env.EMAIL_USERNAME}>`
    });

    console.log(`✅ OTPs sent to old: ${oldEmail}, new: ${newEmail}`);
    return res.status(200).json({ message: "OTP sent to both emails" });
  } catch (err) {
    console.error("❌ Failed to send OTPs:", err);
    return res.status(500).json({ message: "Failed to send OTPs" });
  }
};

// ✅ STEP 2: VERIFY OTP FOR INDIVIDUAL EMAIL
exports.verifyEmailOtp = (req, res) => {
  const { email, otp } = req.body;
  const record = otpStore[email];

  if (!record) {
    return res.status(400).json({ message: "No OTP sent to this email" });
  }

  if (Date.now() > record.expires) {
    return res.status(400).json({ message: "OTP expired" });
  }

  if (record.otp === otp) {
    otpStore[email].verified = true;
    return res.status(200).json({ message: "OTP verified successfully" });
  } else {
    return res.status(400).json({ message: "Invalid OTP" });
  }
};

// ✅ STEP 3: UPDATE EMAIL ONLY IF BOTH OTPS VERIFIED
exports.updateEmailIfBothVerified = async (req, res) => {
  const { oldEmail, newEmail } = req.body;

  const oldRec = otpStore[oldEmail];
  const newRec = otpStore[newEmail];

  if (!oldRec?.verified || !newRec?.verified) {
    return res.status(400).json({ message: "Both OTPs must be verified before updating email" });
  }

  try {
    const user = await User.findOne({ username: oldEmail });
    if (!user) return res.status(404).json({ message: "User not found" });

    user.username = newEmail;
    await user.save();

    // Cleanup
    delete otpStore[oldEmail];
    delete otpStore[newEmail];

    return res.status(200).json({ message: "Email updated successfully" });
  } catch (err) {
    console.error("❌ Error updating email:", err);

    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already exists" });
    }

    return res.status(500).json({ message: "Server error" });
  }
};
