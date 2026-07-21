const axios = require("axios");

// GET /forex/rate
exports.getRates = async (req, res) => {
  try {
    const response = await axios.get("https://api.exchangerate-api.com/v4/latest/USD"); // Base USD
    const data = response.data;

    // Sab currencies ko dynamically format karenge
    const formattedRates = {};
    for (const [currency, rate] of Object.entries(data.rates)) {
      formattedRates[`USD / ${currency}`] = rate.toFixed(4); // 4 decimal precision
    }

    res.json(formattedRates);

  } catch (err) {
    console.error("Error fetching forex rates:", err.message);
    res.status(500).json({ message: "Error fetching currency rates" });
  }
};
