const axios = require("axios");

async function verifyCaptcha(req, res, next) {
  const { captchaToken } = req.body;

  if (!captchaToken) {
    return res.status(400).json({ message: "Captcha token missing" });
  }

  try {
    const secret = process.env.RECAPTCHA_SECRET;
    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify`,
      null,
      {
        params: {
          secret,
          response: captchaToken,
        },
      }
    );

    // console.log("🔑 Captcha response:", response.data);

    if (!response.data.success) {
      return res.status(400).json({ message: "Captcha verification failed" });
    }

    next(); // ✅ Captcha passed
  } catch (err) {
    console.error("Captcha verification error:", err.message);
    return res.status(500).json({ message: "Server error in captcha verification" });
  }
}

module.exports = verifyCaptcha;
