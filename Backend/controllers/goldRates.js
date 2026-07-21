// controllers/goldRates.js
const axios = require("axios");

let cachedRates = null;
let lastFetched = 0;
const CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 hours

// 🌍 Supported countries
const countries = [
  { name: "India", currency: "INR", flag: "https://flagcdn.com/w20/in.png" },
  { name: "United Arab Emirates", currency: "AED", flag: "https://flagcdn.com/w20/ae.png" },
  { name: "United States", currency: "USD", flag: "https://flagcdn.com/w20/us.png" },
  { name: "Canada", currency: "CAD", flag: "https://flagcdn.com/w20/ca.png" },
  { name: "United Kingdom", currency: "GBP", flag: "https://flagcdn.com/w20/gb.png" },
  { name: "Australia", currency: "AUD", flag: "https://flagcdn.com/w20/au.png" },
  { name: "Singapore", currency: "SGD", flag: "https://flagcdn.com/w20/sg.png" },
  { name: "Japan", currency: "JPY", flag: "https://flagcdn.com/w20/jp.png" },
];

// ================================
// 🚀 MAIN FUNCTION
// ================================
const getLiveGoldRates = async (req, res) => {
  try {
    const now = Date.now();

    // Serve cache if still valid
    if (cachedRates && now - lastFetched < CACHE_DURATION) {
      return res.json({
        success: true,
        rates: cachedRates,
        source: "cache",
      });
    }

    const apiKey = process.env.METALS_DEV_API_KEY || "4ACZK6FZJ88FIVOMQIXE426OMQIXE";
    const metalsUrl = `https://api.metals.dev/v1/latest?api_key=${apiKey}&currency=USD&unit=toz`;

    // Fetch metals.dev API
    const metalsResponse = await axios.get(metalsUrl);
    const metals = metalsResponse.data?.metals;

    if (!metals || typeof metals.gold !== "number") {
      throw new Error("Invalid API response from metals.dev");
    }

    const goldUSDPerGram = metals.gold / 31.1035;
    const silverUSDPerGram = metals.silver / 31.1035;

    // Fetch exchange rates
    const fxResponse = await axios.get("https://open.er-api.com/v6/latest/USD");
    const fxRates = fxResponse.data?.rates || {};

    // Build final response
    const rates = countries.map((c) => {
      const rate = fxRates[c.currency] || 1;

      return {
        country: c.name,
        currency: c.currency,
        gold_per_gram: (goldUSDPerGram * rate).toFixed(2),
        silver_per_gram: (silverUSDPerGram * rate).toFixed(2),
        updated_at: new Date(),
        flag: c.flag,
      };
    });

    // Cache results
    cachedRates = rates;
    lastFetched = now;

    res.json({
      success: true,
      rates,
      source: "api",
    });

  } catch (err) {
    console.error("❌ Gold API Error:", err.message);

    // Fallback to cache if exists
    if (cachedRates) {
      return res.json({
        success: true,
        rates: cachedRates,
        source: "cache-fallback",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to fetch live gold rates",
      error: err.message,
    });
  }
};

// Export properly
module.exports = { getLiveGoldRates };
