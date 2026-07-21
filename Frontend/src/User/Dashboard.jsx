import React, { useEffect, useState } from "react";
import { useTheme } from "@mui/material/styles";
import axios from "../utils/axiosConfig";
import { useUser } from "../context/UserContext";
import { Helmet } from "react-helmet-async";
import { Box, CircularProgress, Typography } from "@mui/material";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const theme = useTheme(); // ✅ Theme hook (light/dark ka support)
  const { fetchUser } = useUser();
  const [currencyRates, setCurrencyRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rates, setRates] = useState([]);
  const [goldAmount, setGoldAmount] = useState("");
  const [goldSuccess, setGoldSuccess] = useState("");

  const [imageUrl, setImageUrl] = useState(null);
  const [user, setUser] = useState({
    fullName: "User",
    userId: "USER000",
    referralLink: "/USER000",
    profileImage: null,
  });

  // Dashboard.jsx: handleGoldAddRequest
  const handleGoldAddRequest = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "/gold-wallet/add",
        { amountUSD: Number(goldAmount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setGoldSuccess(res.data.message || "Converted successfully.");
      setGoldAmount("");

      // Update UI from server response (ensure numbers)
      if (res.data.availableBalance !== undefined) {
        setSummary((prev) => ({
          ...prev,
          totalIncome: Number(res.data.availableBalance),
        }));
      }
      if (res.data.goldWallet !== undefined) {
        setUser((prev) => ({
          ...prev,
          wallets: {
            ...prev.wallets,
            goldIncomeWallet: Number(res.data.goldWallet),
          },
        }));
      }

      setTimeout(() => setGoldSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to add amount");
    }
  };

  const [summary, setSummary] = useState({
    levelIncome: 0,
    compoundingIncome: 0,
    clubIncome: 0,
    matchingIncome: 0,
    stakingMatchingIncome: 0,
    ibIncome: 0,
    achievementIncome: 0,
    tradingProfitIncome: 0,
    rewardIncome: 0,
    stakingIncome: 0,
    totalIncome: 0,
    totalWithdrawal: 0,
  });

  const [wallets, setWallets] = useState([
    { type: "Gold Income Wallet", amount: 0 },
  ]);

  const summaryColors = [
    theme.palette.primary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.info.main,
    theme.palette.error.main,
    theme.palette.secondary.main,
  ];

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/user-dashboard-data", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const dbUser = res.data.user;

        setUser((prev) => ({
          ...prev,
          fullName: dbUser?.fullName || "User",
          userId: dbUser?.userId || "USER000",
          referralLink: `/${dbUser?.userId || "USER000"}`,
          profileImage: dbUser?.profileImage || null,
          wallets: dbUser?.wallets || {}, // ✅ important line
        }));

        setSummary((prev) => ({
          ...prev,
          ...(res.data.summary || {}),
        }));
      } catch (err) {
        console.error("Error fetching dashboard:", err);
      }
    };

    fetchDashboard();
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/user-dashboard-data", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // ✅ Extract correct fields from response
        const {
          user: dbUser,
          summary: dbSummary,
          wallets: dbWallets,
        } = res.data;

        // ✅ Update user info + wallet
        setUser((prev) => ({
          ...prev,
          fullName: dbUser?.fullName || "User",
          userId: dbUser?.userId || "USER000",
          referralLink: `/${dbUser?.userId || "USER000"}`,
          profileImage: dbUser?.profileImage || null,
          referredBy: dbUser?.referredBy || "",  
          wallets: dbWallets?.reduce((acc, w) => {
            acc[w.type] = w.amount;
            return acc;
          }, dbUser?.wallets || {}), // 🧠 this merges both object + array data safely
        }));

        // ✅ Update summary data
        setSummary((prev) => ({
          ...prev,
          ...(dbSummary || {}),
        }));
      } catch (err) {
        console.error("Error fetching dashboard:", err);
      }
    };

    fetchDashboard();
  }, []);

  useEffect(() => {
    const fetchRates = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get("/forex/rate");
        setCurrencyRates(res.data);
      } catch (err) {
        console.error("Error fetching rates:", err);
        setError("Failed to fetch currency rates.");
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
    const interval = setInterval(fetchRates, 5 * 60 * 1000); // 5 min refresh
    return () => clearInterval(interval);
  }, []);

  const fetchGoldRates = async () => {
    try {
      const res = await axios.get("/gold/live-rates");
      setRates(res.data.rates || []);
    } catch (err) {
      console.error("Error fetching live gold rates:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoldRates();
    // 🔁 Auto-refresh every 12 hours
    const interval = setInterval(fetchGoldRates, 12 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="container my-4"
      style={{ color: theme.palette.text.primary }}
    >
      <Helmet>
        <title>Dashboard | ROYAL GOLDIND</title>
      </Helmet>

      {/* --------------------- TOP USER PROFILE SECTION --------------------- */}
      <div
        className="card p-4 mb-4 shadow-lg border-0"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          backdropFilter: "blur(10px)",
          borderRadius: "18px",
        }}
      >
        <div className="row align-items-center g-4">
          {/* ------------------ PROFILE IMAGE ------------------ */}
          <div className="col-md-3 d-flex flex-column align-items-center">
                   <img
              src={
                imageUrl ||
                user.profileImage ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user.fullName
                )}&background=random&size=128`
              }
              className="rounded-circle mb-3 shadow-sm border"
              alt="User Avatar"
              width={130}
              height={130}
              style={{ borderColor: "#ddd" }}
            />

            <h5 className="fw-bold mt-2">{user.fullName}</h5>

            {/* ⭐ Referred By */}
            {user.referredBy ? (
              <div
                className="mt-2 px-3 py-1"
                style={{
                  backgroundColor: "#E3F2FD",
                  color: "#0D47A1",
                  borderRadius: "8px",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                }}
              >
                👤 Referred By:{" "}
                <span style={{ fontWeight: "bold" }}>
                  {user.referredBy && user.referredBy !== ""
                    ? user.referredBy
                    : "No Referral Used"}
                </span>
              </div>
            ) : (
              <div
                className="mt-2 px-3 py-1"
                style={{
                  backgroundColor: "#FFF3E0",
                  color: "#E65100",
                  borderRadius: "8px",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                }}
              >
                👤 No Referral Used
              </div>
            )}
          </div>

          {/* ------------------ PREMIUM BADGE ------------------ */}
          <div className="col-md-3 text-center">
            <div
              style={{
                background: "linear-gradient(90deg, #FFD700, #FFB300)",
                color: "#000",
                fontWeight: "700",
                padding: "10px 20px",
                borderRadius: "12px",
                fontSize: "1rem",
                boxShadow: "0px 3px 10px rgba(0,0,0,0.2)",
              }}
            >
              ⭐ Gold Mining Investor
            </div>
          </div>

          {/* ------------------ USER INFO + REFERRAL SHARE ------------------ */}
          <div className="col-md-6 ps-4">
            {/* USER ID Stylish Chip */}
            <h6 className="mb-3">
              <strong>User ID:</strong>{" "}
              <span
                style={{
                  padding: "6px 14px",
                  background: "linear-gradient(90deg, #1976D2, #42A5F5)",
                  color: "#fff",
                  borderRadius: "10px",
                  fontWeight: "700",
                  fontSize: "1rem",
                  boxShadow: "0px 2px 8px rgba(0,0,0,0.2)",
                }}
              >
                {user.userId}
              </span>
            </h6>

            {/* REFERRAL LINK */}
            <label className="fw-bold">Your Referral Link</label>

            <div
              className="input-group mt-1 shadow-sm"
              style={{ borderRadius: "12px", overflow: "hidden" }}
            >
              <input
                type="text"
                className="form-control"
                readOnly
                value={`${window.location.origin}/signup?ref=${user.userId}`}
                style={{
                  backgroundColor: "#f8f9fa",
                  fontWeight: "600",
                  color: "#333",
                }}
              />

              {/* COPY BUTTON */}
              <button
                className="btn btn-primary d-flex align-items-center"
                onClick={() =>
                  navigator.clipboard.writeText(
                    `${window.location.origin}/signup?ref=${user.userId}`
                  )
                }
              >
                📋 Copy
              </button>

              {/* SHARE BUTTON */}
              <button
                className="btn btn-success d-flex align-items-center"
                onClick={() => {
                  const shareData = {
                    title: "Join Royal GoldInd",
                    text: `Join Royal GoldInd using my referral ID ${user.userId}!`,
                    url: `${window.location.origin}/signup?ref=${user.userId}`,
                  };

                  if (navigator.share) {
                    navigator.share(shareData);
                  } else {
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent(
                        `Join Royal GoldInd using my Referral Link:\n${shareData.url}`
                      )}`
                    );
                  }
                }}
              >
                🔗 Share
              </button>
            </div>

            <small className="">
              Share this link on WhatsApp, Telegram, Facebook, SMS — anywhere!
            </small>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div
        className="card p-3 mb-4 shadow"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <h5 className="mb-3">Summary</h5>

        {/* Top Cards: Balance + Withdrawals + Sent + Received */}
        <div className="row g-3 mb-3">
          {/* Available Balance */}
          <div className="col-md-3 col-sm-6">
            <div
              className="card shadow text-center"
              style={{
                backgroundColor: theme.palette.success.main,
                color: theme.palette.success.contrastText,
              }}
            >
              <div className="card-body">
                <h6>Available Balance</h6>
                <h4 className="fw-bold">$ {summary.totalIncome}</h4>
              </div>
            </div>
          </div>

          {/* Total Withdrawals */}
          <div className="col-md-3 col-sm-6">
            <div
              className="card shadow text-center"
              style={{
                backgroundColor: theme.palette.error.main,
                color: theme.palette.error.contrastText,
              }}
            >
              <div className="card-body">
                <h6>Total Withdrawals</h6>
                <h4 className="fw-bold">$ {summary.totalWithdrawal}</h4>
              </div>
            </div>
          </div>

          {/* Total Transfer Sent */}
          <div className="col-md-3 col-sm-6">
            <div
              className="card shadow text-center"
              style={{
                backgroundColor: theme.palette.info.main,
                color: theme.palette.info.contrastText,
              }}
            >
              <div className="card-body">
                <h6>Total Transfer Sent</h6>
                <h4 className="fw-bold">$ {summary.totalTransferSent}</h4>
              </div>
            </div>
          </div>

          {/* ⭐ NEW: Total Transfer Received */}
          <div className="col-md-3 col-sm-6">
            <div
              className="card shadow text-center"
              style={{
                backgroundColor: theme.palette.warning.main,
                color: theme.palette.warning.contrastText,
              }}
            >
              <div className="card-body">
                <h6>Total Transfer Received</h6>
                <h4 className="fw-bold">
                  $ {summary.totalTransferReceived || 0}
                </h4>
              </div>
            </div>
          </div>
        </div>

        {/* Income Breakdown */}
        <h6 className="mb-3">Income Breakdown</h6>

        <div className="row g-3">
          {[
            { key: "miningInvestment", label: "Mining Investment" },
            {
              key: "miningCompoundingInvestment",
              label: "Mining Compounding Investment",
            },
            { key: "miningProfit", label: "Mining Profit" },
            { key: "giftRewardsEarns", label: "Gift & Rewards Earns" },
          ].map((item, idx) => (
            <div className="col-md-3 col-sm-6" key={item.key}>
              <div
                className="card shadow text-center"
                style={{
                  minHeight: "100px", // ⭐ FIXED Height for all cards
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: summaryColors[idx % summaryColors.length],
                  color: theme.palette.getContrastText(
                    summaryColors[idx % summaryColors.length]
                  ),
                }}
              >
                <div
                  className="card-body d-flex flex-column justify-content-between"
                  style={{ padding: "10px" }}
                >
                  <h6 style={{ minHeight: "40px" }}>
                    {/* ⭐ Title area fixed height (2 lines max) */}
                    {item.label}
                  </h6>

                  <h5 className="fw-bold" style={{ marginTop: "10px" }}>
                    $
                    {summary?.[item.key]
                      ? Number(summary[item.key]).toFixed(2)
                      : "0.00"}
                  </h5>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 🏅 Gold Wallet Section */}
      <div
        className="card p-4 mb-5 shadow-lg"
        style={{
          background: `linear-gradient(145deg, ${theme.palette.background.paper}, ${theme.palette.background.default})`,
          color: theme.palette.text.primary,
          borderRadius: "16px",
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(90deg, #FFD700, #E6B800, #D4AF37)",
            color: "#000",
            padding: "10px 16px",
            borderRadius: "10px",
            textAlign: "center",
            fontWeight: "700",
            fontSize: "1.2rem",
            letterSpacing: "0.5px",
            boxShadow: "0 2px 5px rgba(0,0,0,0.15)",
          }}
        >
          🏅 Gold Wallet
        </div>

        {/* Wallet Info */}
        <div
          className="d-flex flex-wrap justify-content-between align-items-center mt-4"
          style={{ gap: "20px" }}
        >
          {/* Available Balance Card */}
          <div
            className="p-3 flex-fill text-center shadow-sm"
            style={{
              background: theme.palette.mode === "dark" ? "#1e1e1e" : "#fff",
              borderRadius: "10px",
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <h6 className="mb-1">Available Balance (USD)</h6>
            <h4
              className="fw-bold"
              style={{ color: theme.palette.success.main, fontSize: "1.5rem" }}
            >
              ${summary?.totalIncome?.toLocaleString() || 0}
            </h4>
          </div>

          {/* Gold Wallet Auto Conversion */}
          <div
            className="p-3 flex-fill text-center shadow-sm"
            style={{
              background: theme.palette.mode === "dark" ? "#1e1e1e" : "#fff",
              borderRadius: "10px",
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <h6 className="mb-1">Gold Wallet Balance</h6>

            {/* Convert USD → Gold Grams */}
            <h4
              className="fw-bold"
              style={{ color: theme.palette.warning.main, fontSize: "1.5rem" }}
            >
              🪙{" "}
              {(summary?.totalIncome ? summary.totalIncome / 120 : 0).toFixed(
                3
              )}{" "}
              g
            </h4>
          </div>

          {/* Conversion Rate */}
          <div
            className="p-3 text-center shadow-sm"
            style={{
              background: theme.palette.mode === "dark" ? "#1e1e1e" : "#fff",
              borderRadius: "10px",
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <h6 className="mb-1">Conversion Rate</h6>

            <strong>10g = $1200</strong>
          </div>
        </div>
      </div>

      {/* Live Gold Rates */}
      <div
        className="card p-3 mb-4 shadow"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <h5 className="mb-3">🌍 Live Gold & Silver Rates</h5>
        <div className="row g-3">
          {rates.map((rate, idx) => (
            <div className="col-md-3 col-sm-6" key={idx}>
              <div
                className="card text-center p-3 shadow-sm"
                style={{
                  backgroundColor: summaryColors[idx % summaryColors.length],
                  color: theme.palette.getContrastText(
                    summaryColors[idx % summaryColors.length]
                  ),
                }}
              >
                <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                  <img
                    src={rate.flag}
                    alt={`${rate.country} flag`}
                    style={{
                      width: 26,
                      height: 18,
                      borderRadius: "3px",
                      objectFit: "cover",
                      border: "1px solid rgba(255,255,255,0.3)",
                    }}
                  />
                  <h6
                    style={{
                      fontWeight: "700",
                      // color: "#FFD700",
                      margin: 0,
                    }}
                  >
                    {rate.country}
                  </h6>
                </div>
                <p className="mb-1">
                  Gold: <strong>{rate.gold_per_gram}</strong> {rate.currency}/g
                </p>
                <p>
                  Silver: <strong>{rate.silver_per_gram}</strong>{" "}
                  {rate.currency}/g
                </p>
              </div>
            </div>
          ))}
        </div>
        <p className=" mt-2" style={{ fontSize: "12px" }}>
          Updated: {new Date(rates[0]?.updated_at).toLocaleString()}
        </p>
      </div>

      {/* Live Forex currency rates */}

      <div
        className="card p-3 mb-4 shadow"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5>💱 Live Currency Rates</h5>
          <Link to="/dashboard/all-currency-rates" className="btn btn-sm btn-primary">
            View All
          </Link>
        </div>

        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : (
          <div className="row g-3">
            {Object.entries(currencyRates)
              .slice(0, 8) // ✅ Only top 8 rates on dashboard
              .map(([pair, rate], idx) => (
                <div className="col-md-3 col-sm-6" key={idx}>
                  <div
                    className="card shadow text-center"
                    style={{
                      backgroundColor:
                        summaryColors[idx % summaryColors.length],
                      color: theme.palette.getContrastText(
                        summaryColors[idx % summaryColors.length]
                      ),
                    }}
                  >
                    <div className="card-body">
                      <h6 className="mb-2">{pair}</h6>
                      <h5 className="fw-bold">{rate}</h5>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Market Widget */}
      <div
        className="card p-4 shadow"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <h5 className="text-start mb-3">🌐 Live Forex Market Widget</h5>
        <iframe
          src="https://www.tradingview-widget.com/embed-widget/forex-cross-rates/?locale=en"
          title="Forex Widget"
          frameBorder="0"
          style={{
            width: "100%",
            height: "450px",
            borderRadius: "8px",
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
