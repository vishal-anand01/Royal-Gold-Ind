import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { useTheme } from "@mui/material/styles";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Collapse,
  IconButton,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";

const Deposit = () => {
  const theme = useTheme();

  /* ================= FORM STATE ================= */
  const [formData, setFormData] = useState({
    amount: "",
    amountType: "USD",
    depositMethod: "",
    transactionPassword: "",
    notes: "",
    walletAddress: "",
    bankDetails: {
      accountHolderName: "",
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      branchName: "",
    },
  });

  /* ================= UI STATE ================= */
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const [sendingOtp, setSendingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /* ================= HISTORY STATE ================= */
  const [deposits, setDeposits] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [openRow, setOpenRow] = useState(null);

  /* ================= FETCH HISTORY ================= */
  useEffect(() => {
    fetchDepositHistory();
  }, []);

  const fetchDepositHistory = async () => {
    try {
      const res = await axios.get("/user/deposit/history");
      setDeposits(res.data || []);
    } catch {
      setError("❌ Failed to load deposit history");
    } finally {
      setHistoryLoading(false);
    }
  };

  /* ================= OTP ================= */
  const handleSendOtp = async () => {
    setError("");
    setSuccess("");
    try {
      setSendingOtp(true);
      await axios.post("/wallet/send-otp");
      setOtpSent(true);
      setSuccess("✅ OTP sent successfully");
    } catch (err) {
      setError(err.response?.data?.message || "❌ Failed to send OTP");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError("");
    setSuccess("");

    if (!otp.trim()) {
      setError("⚠ Please enter OTP");
      return;
    }

    try {
      const res = await axios.post("/wallet/verify-otp", { otp });
      if (res.data.success) {
        setOtpVerified(true);
        setSuccess("✅ OTP verified successfully");
      } else {
        setError("❌ Invalid OTP");
      }
    } catch (err) {
      setError(err.response?.data?.message || "❌ OTP verification failed");
    }
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // 🔴 VALIDATION
    if (!formData.amount || Number(formData.amount) <= 0)
      return setError("⚠ Amount must be greater than 0");

    if (!formData.depositMethod)
      return setError("⚠ Please select deposit method");

    if (!formData.transactionPassword)
      return setError("⚠ Transaction password required");

    if (!otpVerified) return setError("⚠ Please verify OTP first");

    if (
      (formData.depositMethod === "USDT_BEP20" ||
        formData.depositMethod === "USDT_TRC20") &&
      !formData.walletAddress.trim()
    )
      return setError("⚠ Wallet Address / ID required");

    if (formData.depositMethod === "BANK") {
      const b = formData.bankDetails;
      if (
        !b.accountHolderName ||
        !b.bankName ||
        !b.accountNumber ||
        !b.ifscCode
      )
        return setError("⚠ Please fill all bank details");
    }

    const payload = {
      amount: Number(formData.amount),
      amountType: formData.amountType,
      depositMethod: formData.depositMethod,
      transactionPassword: formData.transactionPassword,
      notes: formData.notes,
      walletAddress: formData.walletAddress,
      bankDetails: formData.bankDetails,
    };

    try {
      setSubmitting(true);
      const res = await axios.post("/user/deposit/request", payload);

      setSuccess(res.data.message || "✅ Deposit request submitted");

      // RESET
      setFormData({
        amount: "",
        amountType: "USD",
        depositMethod: "",
        transactionPassword: "",
        notes: "",
        walletAddress: "",
        bankDetails: {
          accountHolderName: "",
          bankName: "",
          accountNumber: "",
          ifscCode: "",
          branchName: "",
        },
      });

      setOtp("");
      setOtpSent(false);
      setOtpVerified(false);

      fetchDepositHistory();
    } catch (err) {
      setError(err.response?.data?.message || "❌ Deposit failed");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= HELPERS ================= */
  const getAmountDisplay = (d) =>
    d.amountType === "INR"
      ? `₹ ${Number(d.amount).toLocaleString("en-IN")}`
      : `$ ${Number(d.amount).toLocaleString()}`;

  const getMethodLabel = (m) =>
    ({
      BANK: "🏦 Bank Transfer",
      USDT_BEP20: "💰 USDT (BEP20)",
      USDT_TRC20: "💵 USDT (TRC20)",
    }[m] || "-");

  /* ================================================= */
  return (
    <div className="container mt-4">
      <Helmet>
        <title>Deposit | ROYAL GOLDIND</title>
      </Helmet>

      {/* ================= FORM ================= */}
      <div className="card shadow-lg mb-4">
        <div className="card-header bg-primary text-white text-center fw-bold">
          Deposit Funds
        </div>

        <div
          className="card-body"
          style={{
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            {/* Amount */}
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
                  <option value="INR">INR</option>
                </select>
              </div>
            </div>

            {/* Deposit Method */}
            <div className="mb-3 row">
              <label className="col-sm-4 col-form-label">Deposit Method</label>
              <div className="col-sm-8">
                <select
                  className="form-select"
                  value={formData.depositMethod}
                  onChange={(e) =>
                    setFormData({ ...formData, depositMethod: e.target.value })
                  }
                  required
                >
                  <option value="">-- Select Method --</option>
                  <option value="BANK">Bank Transfer</option>
                  <option value="USDT_BEP20">USDT (BEP20)</option>
                  <option value="USDT_TRC20">USDT (TRC20)</option>
                </select>
              </div>
            </div>

            {/* USDT */}
            {(formData.depositMethod === "USDT_BEP20" ||
              formData.depositMethod === "USDT_TRC20") && (
              <div className="mb-3 row">
                <label className="col-sm-4 col-form-label">
                  Wallet Address / ID
                </label>
                <div className="col-sm-8">
                  <input
                    className="form-control"
                    value={formData.walletAddress}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        walletAddress: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>
            )}

            {/* BANK DETAILS */}
            {formData.depositMethod === "BANK" &&
              [
                ["Account Holder Name", "accountHolderName"],
                ["Bank Name", "bankName"],
                ["Account Number", "accountNumber"],
                ["IFSC Code", "ifscCode"],
                ["Branch Name", "branchName"],
              ].map(([label, key]) => (
                <div className="mb-3 row" key={key}>
                  <label className="col-sm-4 col-form-label">{label}</label>
                  <div className="col-sm-8">
                    <input
                      className="form-control"
                      value={formData.bankDetails[key]}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bankDetails: {
                            ...formData.bankDetails,
                            [key]: e.target.value,
                          },
                        })
                      }
                      required={key !== "branchName"}
                    />
                  </div>
                </div>
              ))}

            {/* Transaction Password */}
            <div className="mb-3 row">
              <label className="col-sm-4 col-form-label">
                Transaction Password
              </label>
              <div className="col-sm-8">
                <input
                  type="password"
                  className="form-control"
                  value={formData.transactionPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      transactionPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            {/* Notes */}
            <div className="mb-3 row">
              <label className="col-sm-4 col-form-label">
                Notes (Optional)
              </label>
              <div className="col-sm-8">
                <textarea
                  className="form-control"
                  rows="2"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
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
                    disabled={sendingOtp}
                  >
                    {sendingOtp ? "Sending..." : "Send OTP"}
                  </button>
                ) : !otpVerified ? (
                  <>
                    <input
                      className="form-control me-2"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleVerifyOtp}
                    >
                      Verify
                    </button>
                  </>
                ) : (
                  <span className="badge bg-success">Verified</span>
                )}
              </div>
            </div>

            <div className="text-center mt-4">
              <button
                type="submit"
                className="btn btn-success px-5"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Deposit"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ================= HISTORY ================= */}
      <Box
        sx={{
          backgroundColor: theme.palette.background.paper,
          borderRadius: 2,
          p: 2,
          boxShadow: 2,
        }}
      >
        <Typography
          variant="h6"
          align="center"
          sx={{
            fontWeight: "bold",
            mb: 2,
            backgroundColor: theme.palette.primary.main,
            color: "#fff",
            py: 1,
            borderRadius: 1,
          }}
        >
          Deposit History
        </Typography>

        {historyLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
            <CircularProgress />
          </Box>
        ) : deposits.length === 0 ? (
          <Alert severity="info" sx={{ textAlign: "center" }}>
            No deposits found
          </Alert>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell align="center">Amount</TableCell>
                  <TableCell align="center">Method</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Requested At</TableCell>
                  <TableCell align="center">Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {deposits.map((d, index) => (
                  <React.Fragment key={d._id}>
                    <TableRow hover>
                      <TableCell align="center">
                        {getAmountDisplay(d)}
                      </TableCell>
                      <TableCell align="center">
                        {getMethodLabel(d.depositMethod)}
                      </TableCell>
                      <TableCell align="center">
                        {d.status === "pending" && (
                          <Chip label="⏳ Pending" color="warning" />
                        )}
                        {d.status === "approved" && (
                          <Chip label="✅ Approved" color="success" />
                        )}
                        {d.status === "rejected" && (
                          <Chip label="❌ Rejected" color="error" />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {new Date(d.createdAt).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          onClick={() =>
                            setOpenRow(openRow === index ? null : index)
                          }
                        >
                          {openRow === index ? (
                            <KeyboardArrowUp />
                          ) : (
                            <KeyboardArrowDown />
                          )}
                        </IconButton>
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={5} sx={{ p: 0 }}>
                        <Collapse in={openRow === index}>
                          <Box sx={{ p: 2 }}>
                            {d.depositMethod === "BANK" && (
                              <>
                                <Typography fontWeight="bold">
                                  🏦 Bank Details
                                </Typography>
                                <Typography>
                                  Account Holder:{" "}
                                  {d.bankDetails?.accountHolderName}
                                </Typography>
                                <Typography>
                                  Bank: {d.bankDetails?.bankName}
                                </Typography>
                                <Typography>
                                  Account No: {d.bankDetails?.accountNumber}
                                </Typography>
                                <Typography>
                                  IFSC: {d.bankDetails?.ifscCode}
                                </Typography>
                              </>
                            )}

                            {(d.depositMethod === "USDT_BEP20" ||
                              d.depositMethod === "USDT_TRC20") && (
                              <>
                                <Typography>
                                  <span className="fw-bold">
                                    💰 Wallet Address / ID :
                                  </span>{" "}
                                  {d.walletAddress}
                                </Typography>
                              </>
                            )}

                            {d.notes && (
                              <Typography sx={{ mt: 1 }}>
                                <strong>Notes:</strong> {d.notes}
                              </Typography>
                            )}
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </div>
  );
};

export default Deposit;
