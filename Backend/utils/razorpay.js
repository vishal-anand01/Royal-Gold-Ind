const Razorpay = require("razorpay");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,     // test key_id
  key_secret: process.env.RAZORPAY_KEY_SECRET, // test key_secret
});

module.exports = razorpay;
