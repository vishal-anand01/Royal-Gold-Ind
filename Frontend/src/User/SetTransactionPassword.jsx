import React, { useState, useEffect } from "react";
import { Button, CircularProgress } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import axios from "../utils/axiosConfig";
import { useTheme } from "@mui/material/styles";
import { Helmet } from "react-helmet-async";

const securityQuestions = [
  "What was the first trip you went on without your family?",
  "What was the model of your first mobile phone?",
  "What is the name of your favorite teacher?",
  "What was your childhood nickname?",
  "What is your favorite sports team?",
  "What is your favorite book?",
  "What is your favorite movie?",
  "What was the name of your first pet?",
  "What is your favorite hobby?",
  "What is your best friend's first name?",
  "What city were you born in?",
  "What is your favorite food?",
  "What is your favorite color?"
];

const SetSecurityAndTransactionPassword = () => {
  const [form, setForm] = useState({
    securityQuestion: "",
    answer: "",
    transactionPassword: "",
    confirmPassword: "",
    otp: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [alreadySet, setAlreadySet] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    // ✅ Check if transaction password already exists
    const fetchUser = async () => {
      try {
        const res = await axios.get("/dashboard-data"); // user info wali API
        if (res.data?.user?.transactionPasswordSet) {
          setAlreadySet(true);
        }
      } catch (err) {
        console.error("Failed to fetch user data", err);
      }
    };
    fetchUser();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const sendOtp = async () => {
    setOtpSending(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("/wallet/send-otp", {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(res.data.message);
      setOtpSent(true);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setOtpSending(false);
    }
  };

  const verifyOtp = async () => {
    setOtpVerifying(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("/wallet/verify-otp", { otp: form.otp }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        alert(res.data.message);
        setOtpVerified(true);
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to verify OTP");
    } finally {
      setOtpVerifying(false);
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!otpVerified) {
    setError("Please verify OTP first");
    return;
  }

  try {
    const token = localStorage.getItem("token");
    const res = await axios.post("/set-transaction-password", form, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.data.success) {
      setSuccess(res.data.message);
      setForm({
        securityQuestion: "",
        answer: "",
        transactionPassword: "",
        confirmPassword: "",
        otp: ""
      });
      setOtpSent(false);
      setOtpVerified(false);
    } else {
      setError(res.data.message);
    }
  } catch (err) {
    setError(err.response?.data?.message || "Submission failed.");
  }
};


  if (alreadySet) {
    return (
      <div className="container my-5">
        <div className="alert alert-warning p-4 rounded">
          <h5><strong>Transaction Password Already Set</strong></h5>
          <p>
            You have already created your transaction password. For security reasons,
            it cannot be changed. Please remember your password to use in all future transactions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container my-5">
      <Helmet><title>Set Transaction Password | ROYAL GOLDIND</title></Helmet>
      <div className="alert alert-info p-4 rounded">
        <h5><strong>Important Notice: "Transaction Password"</strong></h5>
        <p>
          Please be informed that the transaction password can only be created once
          and cannot be changed later. You are required to remember this password,
          as it will be needed for all transaction-related activities.
        </p>
      </div>

      <div className="card shadow-sm p-4" style={{
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
      }}>
        <h3 className="mb-4 text-center">Set Your Security & Transaction Password</h3>

        <form onSubmit={handleSubmit}>
          {/* Security Question */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Security Question</label>
            <div className="col-md-9">
              <select
                className="form-select"
                name="securityQuestion"
                value={form.securityQuestion}
                onChange={handleChange}
                required
                style={{
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                }}
              >
                <option value="">-- Select a question --</option>
                {securityQuestions.map((q, idx) => (
                  <option key={idx} value={q}>{q}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Answer */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Answer</label>
            <div className="col-md-9">
              <input
                type="text"
                className="form-control"
                name="answer"
                value={form.answer}
                onChange={handleChange}
                required
                style={{
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                }}
              />
            </div>
          </div>

          {/* New Password */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">New Password</label>
            <div className="col-md-9">
              <input
                type="password"
                className="form-control"
                name="transactionPassword"
                value={form.transactionPassword}
                onChange={handleChange}
                required
                style={{
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                }}
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">Confirm Password</label>
            <div className="col-md-9">
              <input
                type="password"
                className="form-control"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                style={{
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                }}
              />
            </div>
          </div>

          {/* OTP Section */}
          <div className="row mb-3 align-items-center">
            <label className="col-md-3 col-form-label">One-Time Password</label>
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                name="otp"
                value={form.otp}
                onChange={handleChange}
                disabled={!otpSent || otpVerified}
                required
                style={{
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                }}
              />
            </div>
            <div className="col-md-3">
              {!otpSent && (
                <Button variant="outlined" onClick={sendOtp} disabled={otpSending}>
                  {otpSending ? <CircularProgress size={20} /> : <><SendIcon /> Send OTP</>}
                </Button>
              )}
              {otpSent && !otpVerified && (
                <Button variant="outlined" onClick={verifyOtp} disabled={otpVerifying}>
                  {otpVerifying ? <CircularProgress size={20} /> : "Verify OTP"}
                </Button>
              )}
              {otpVerified && (
                <Button variant="contained" disabled>
                  Verified
                </Button>
              )}
            </div>
          </div>

          {/* Errors */}
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {/* Save Button */}
          <div className="text-center">
            <Button type="submit" variant="contained" color="primary">
              Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SetSecurityAndTransactionPassword;
