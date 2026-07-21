import React, { useState, useEffect } from "react";
import axios from "../utils/axiosConfig";
import { useTheme } from "@mui/material/styles";
import { Helmet } from "react-helmet-async";

const Withdraw = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [formData, setFormData] = useState({
    amount: "",
    amountType: "USD", // ⭐ New field
    withdrawalMethod: "",
    transactionPassword: "",
    notes: "",
    walletAddress: "", // ⭐ New field for USDT
    bankDetails: {},
  });

  const [message, setMessage] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const theme = useTheme();

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      const res = await axios.get("/user/withdraw/history");
      setWithdrawals(res.data);
    } catch (err) {
      console.error("Withdrawals fetch error:", err.message);
    }
  };

  const handleSendOtp = async () => {
    try {
      setLoading(true);
      const res = await axios.post("/wallet/send-otp");
      alert(res.data.message || "OTP sent successfully");
      setOtpSent(true);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      setMessage("⚠ Please enter OTP");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post("/wallet/verify-otp", { otp: otp.trim() });

      if (res.data.success) {
        setOtpVerified(true);
        setMessage("✅ OTP Verified Successfully");
      } else {
        setMessage(res.data.message || "OTP verification failed");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otpVerified) {
      setMessage("⚠ Please verify OTP first");
      return;
    }

    if (!formData.amount || !formData.transactionPassword || !formData.withdrawalMethod) {
      setMessage("⚠ Please fill all required fields");
      return;
    }

    const payload = {
      amount: Number(formData.amount),
      amountType: formData.amountType,
      transactionPassword: formData.transactionPassword,
      withdrawalMethod: formData.withdrawalMethod,
      notes: formData.notes.trim(),
    };

    // ⭐ If BANK selected → send bank details
    if (formData.withdrawalMethod === "BANK") {
      payload.bankDetails = formData.bankDetails;
    }

    // ⭐ If USDT selected → send walletAddress
    if (
      formData.withdrawalMethod === "USDT_BEP20" ||
      formData.withdrawalMethod === "USDT_TRC20"
    ) {
      payload.walletAddress = formData.walletAddress;
    }

    if (isNaN(payload.amount) || payload.amount <= 0) {
      setMessage("⚠ Amount must be greater than 0");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post("/user/withdraw/request", payload);
      setMessage(res.data.message);

      // Reset form
      setFormData({
        amount: "",
        amountType: "USD",
        withdrawalMethod: "",
        transactionPassword: "",
        notes: "",
        walletAddress: "",
        bankDetails: {},
      });

      setOtp("");
      setOtpSent(false);
      setOtpVerified(false);
      fetchWithdrawals();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error submitting withdrawal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <Helmet>
        <title>Withdraw | ROYAL GOLDIND</title>
      </Helmet>

      <div className="card shadow-lg mb-4">
        <div className="card-header bg-primary text-white text-center fw-bold">
          Withdraw Funds
          <div className="small">Processing time 24h - 48h</div>
        </div>

        <div
          className="card-body"
          style={{
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          }}
        >
          {message && (
            <div
              className={`alert ${
                message.includes("Error")
                  ? "alert-danger"
                  : message.includes("⚠")
                  ? "alert-warning"
                  : "alert-success"
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* ⭐ Amount + USD/GOLD Selector */}
            <div className="mb-3 row">
              <label className="col-sm-4 col-form-label">Amount</label>

              <div className="col-sm-5">
                <input
                  type="number"
                  className="form-control"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  required
                  min="1"
                />
              </div>

              <div className="col-sm-3">
                <select
                  className="form-select"
                  value={formData.amountType}
                  onChange={(e) =>
                    setFormData({ ...formData, amountType: e.target.value })
                  }
                >
                  <option value="USD">USD</option>
                  <option value="GOLD">Gold (Gram)</option>
                </select>
              </div>
            </div>

            {/* Withdrawal Method */}
            <div className="mb-3 row">
              <label className="col-sm-4 col-form-label">Withdrawal Method</label>
              <div className="col-sm-8">
                <select
                  className="form-select"
                  value={formData.withdrawalMethod || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, withdrawalMethod: e.target.value })
                  }
                  required
                >
                  <option value="">-- Select Method --</option>
                  <option value="BANK">Bank Transfer</option>
                  <option value="USDT_BEP20">USDT (BEP20)</option>
                  <option value="USDT_TRC20">USDT (TRC20)</option>
                  <option value="GOLD_WALLET">Gold Wallet Balance</option>
                </select>
              </div>
            </div>

            {/* ⭐ USDT Wallet Address Field */}
            {(formData.withdrawalMethod === "USDT_BEP20" ||
              formData.withdrawalMethod === "USDT_TRC20") && (
              <div className="mb-3 row">
                <label className="col-sm-4 col-form-label">Wallet Address / ID</label>
                <div className="col-sm-8">
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={formData.walletAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, walletAddress: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {/* BANK Fields */}
            {formData.withdrawalMethod === "BANK" && (
              <>
                <div className="mb-3 row">
                  <label className="col-sm-4 col-form-label">
                    Account Holder Name
                  </label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.bankDetails?.accountHolderName || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankDetails: {
                            ...formData.bankDetails,
                            accountHolderName: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="mb-3 row">
                  <label className="col-sm-4 col-form-label">Bank Name</label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.bankDetails?.bankName || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankDetails: {
                            ...formData.bankDetails,
                            bankName: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="mb-3 row">
                  <label className="col-sm-4 col-form-label">Account Number</label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.bankDetails?.accountNumber || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankDetails: {
                            ...formData.bankDetails,
                            accountNumber: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="mb-3 row">
                  <label className="col-sm-4 col-form-label">IFSC Code</label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.bankDetails?.ifscCode || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankDetails: {
                            ...formData.bankDetails,
                            ifscCode: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="mb-3 row">
                  <label className="col-sm-4 col-form-label">Branch Name</label>
                  <div className="col-sm-8">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.bankDetails?.branchName || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankDetails: {
                            ...formData.bankDetails,
                            branchName: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </>
            )}

            {/* Transaction Password */}
            <div className="mb-3 row">
              <label className="col-sm-4 col-form-label">Transaction Password</label>
              <div className="col-sm-8">
                <input
                  type="password"
                  className="form-control"
                  value={formData.transactionPassword}
                  onChange={(e) =>
                    setFormData({ ...formData, transactionPassword: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            {/* Notes */}
            <div className="mb-3 row">
              <label className="col-sm-4 col-form-label">Notes (Optional)</label>
              <div className="col-sm-8">
                <textarea
                  rows="2"
                  className="form-control"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                ></textarea>
              </div>
            </div>

            {/* OTP */}
            <div className="mb-3 row align-items-center">
              <label className="col-sm-4 col-form-label">OTP</label>
              <div className="col-sm-8 d-flex">
                {!otpSent ? (
                  <button
                    type="button"
                    className="btn btn-warning"
                    onClick={handleSendOtp}
                    disabled={loading}
                  >
                    {loading ? "Sending..." : "Send OTP"}
                  </button>
                ) : !otpVerified ? (
                  <>
                    <input
                      type="text"
                      className="form-control me-2"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleVerifyOtp}
                      disabled={loading}
                    >
                      {loading ? "Verifying..." : "Verify OTP"}
                    </button>
                  </>
                ) : (
                  <span className="badge bg-success d-flex align-items-center">
                    ✅ Verified
                  </span>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="text-center mt-4">
              <button
                type="submit"
                className="btn btn-success px-5"
                disabled={!otpVerified || loading}
              >
                {loading ? "Processing..." : "Submit Withdrawal"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Withdraw;
