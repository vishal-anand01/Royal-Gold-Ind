const nodemailer = require("nodemailer");

// Simple in-memory OTP store (can be replaced by Redis or DB)
const otpStore = {};

/**
 * 💎 Royal GoldInd - Premium Universal OTP Email Template
 */
const createOtpEmailHtml = (otp) => `
  <div style="font-family: 'Poppins', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 640px; margin: 30px auto; background: #0b0b0b; border-radius: 14px; overflow: hidden; color: #f5f5f5; box-shadow: 0 4px 25px rgba(212, 175, 55, 0.25); border: 1px solid rgba(212,175,55,0.3);">
    
    <!-- Header -->
    <div style="text-align: center; background: linear-gradient(90deg, #b8860b, #ffcc00, #d4af37); padding: 35px 20px;">
      <img src="https://royalgoldind.com/assets/RoyalGoldInd-CjOjioNQ.png" alt="Royal GoldInd Logo" style="width: 110px; height: 110px; border-radius: 50%; background: #fff; padding: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.2);" />
      <h1 style="margin: 15px 0 5px; color: #000; font-size: 28px; font-weight: 800; letter-spacing: 1px;">Royal GoldInd</h1>
      <p style="margin: 0; color: #222; font-size: 15px; font-weight: 500; letter-spacing: 0.5px;">Secure One-Time Password (OTP)</p>
    </div>

    <!-- Body -->
    <div style="padding: 38px 30px; text-align: center; background: #0b0b0b;">
      <p style="font-size: 17px; color: #e5e5e5; margin-bottom: 10px;">Dear Valued Member,</p>
      <p style="font-size: 15px; color: #d1d1d1; line-height: 1.7; max-width: 520px; margin: 0 auto;">
        Thank you for being a part of <strong style="color:#ffd700;">Royal GoldInd</strong> — a trusted name in the world of digital gold and investment excellence.
        <br/><br/>
        For your account security, please use the following <strong style="color:#ffd700;">One-Time Password (OTP)</strong> to proceed with your action securely.
      </p>

      <!-- OTP Box -->
      <div style="font-size: 34px; font-weight: 700; color: #000; background: linear-gradient(90deg, #ffd700, #f5d142, #d4af37); display: inline-block; padding: 16px 36px; border-radius: 10px; letter-spacing: 6px; margin: 30px 0; box-shadow: 0 4px 12px rgba(212,175,55,0.4);">
        ${otp}
      </div>

      <p style="margin-top: 10px; font-size: 14px; color: #ccc;">
        ⚠️ This OTP is valid for <strong>5 minutes</strong>. Please keep it confidential and do not share it with anyone.
      </p>

      <hr style="margin: 30px auto; width: 60%; border: none; border-top: 1px solid rgba(255,215,0,0.1);" />

      <p style="font-size: 14px; color: #aaa; line-height: 1.6;">
        Need assistance? Our team is here to help you with any queries regarding your account or services.
      </p>

      <a href="https://royalgoldind.com" style="display: inline-block; margin-top: 15px; padding: 12px 28px; background: linear-gradient(90deg, #d4af37, #ffd700); color: #000; text-decoration: none; border-radius: 8px; font-weight: 600;">
        Visit Royal GoldInd
      </a>
    </div>

    <!-- Footer -->
    <div style="background: #111; padding: 20px; font-size: 12.5px; text-align: center; color: #aaa; border-top: 1px solid rgba(255,215,0,0.15);">
      <p style="margin: 0 0 8px;">You are receiving this email because you are registered with <strong style="color:#d4af37;">Royal GoldInd</strong>.</p>
      <p style="margin: 0;">If you did not initiate this request, please ignore this message.</p>
      <p style="margin-top: 12px; font-size: 11.5px; color: #666;">© ${new Date().getFullYear()} Royal GoldInd. All Rights Reserved.<br/>
        <a href="https://royalgoldind.com/contact" style="color:#d4af37; text-decoration:none;">Contact Support</a> |
        <a href="https://royalgoldind.com" style="color:#d4af37; text-decoration:none;">royalgoldind.com</a>
      </p>
    </div>
  </div>
`;

/**
 * @desc Send OTP to given email
 */
exports.sendOtp = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore[email] = otp;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"Royal GoldInd" <${process.env.EMAIL_USERNAME}>`,
      to: email,
      subject: "🔒 Your OTP Code - Royal GoldInd Verification",
      html: createOtpEmailHtml(otp),
    };

    await transporter.sendMail(mailOptions);

    console.log(`✅ OTP ${otp} sent to ${email}`);
    return res.status(200).json({ message: "OTP sent to email" });
  } catch (error) {
    console.error("❌ Error sending OTP:", error);
    return res.status(500).json({ message: "Failed to send OTP" });
  }
};

/**
 * @desc Verify received OTP
 */
exports.verifyOtp = (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp)
    return res.status(400).json({ success: false, message: "Email and OTP are required" });

  if (otpStore[email] && otpStore[email] == otp) {
    delete otpStore[email]; // OTP used once only
    return res.json({ success: true, message: "OTP verified successfully" });
  }

  return res.status(400).json({ success: false, message: "Invalid OTP" });
};
