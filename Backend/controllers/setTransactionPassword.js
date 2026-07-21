const bcrypt = require("bcryptjs");
const User = require("../models/User"); // ✅ यह line जरूरी है

exports.setTransactionPassword = async (req, res) => {
  const { securityQuestion, answer, transactionPassword, confirmPassword, otp } = req.body;
  const userId = req.user.id;

  if (!securityQuestion || !answer || !transactionPassword || !confirmPassword || !otp) {
    return res.status(400).json({ success: false, message: "All fields are required." });
  }

  if (transactionPassword !== confirmPassword) {
    return res.status(400).json({ success: false, message: "Passwords do not match." });
  }

  const email = req.user.username;
  const { isWalletOtpVerified } = require("./walletOtpController");

  if (!isWalletOtpVerified(email)) {
    return res.status(400).json({ success: false, message: "OTP not verified or expired." });
  }

  try {
    const user = await User.findById(userId).select("+transactionPassword");

    if (user.transactionPassword) {
      return res.status(400).json({ success: false, message: "Transaction password is already set and cannot be changed." });
    }

    const hashedTxPassword = await bcrypt.hash(transactionPassword, 12);

    await User.findByIdAndUpdate(userId, {
      transactionPassword: hashedTxPassword,
      securityQuestion: securityQuestion,
      securityAnswer: answer
    });

    return res.json({ success: true, message: "Security question and transaction password set successfully." });
  } catch (err) {
    console.error("❌ Set security & transaction password error:", err.message);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};
