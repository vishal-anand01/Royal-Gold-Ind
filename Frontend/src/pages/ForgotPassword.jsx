import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import axios from "../utils/axiosConfig";
import { encryptData } from "../utils/encryption";
import LoginBg from "../assets/image/loginpage.jpg";
import RoyalGoldIND from "../assets/image/RoyalGoldInd.png";
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  Paper,
  IconButton,
  InputAdornment,
  CircularProgress,
  Grid,
  Stack,
  Avatar,
  Divider,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Collapse,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Mail,
  Lock,
  Key,
  Security,
  BarChart,
  TrendingUp,
  Stars,
  VerifiedUser,
  CheckCircleOutline,
} from "@mui/icons-material";
import "bootstrap/dist/css/bootstrap.min.css";

const steps = ["Verify Email", "Enter OTP", "Reset Password"];

const Feature = ({ icon, title, subtitle }) => (
  <Stack direction="row" spacing={2} alignItems="flex-start">
    <Avatar
      sx={{
        bgcolor: "rgba(212,175,55,0.12)",
        color: "#d4af37",
        width: { xs: 40, md: 48 },
        height: { xs: 40, md: 48 },
      }}
    >
      {icon}
    </Avatar>
    <Box sx={{ textAlign: "left" }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#fff" }}>
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: "#d0d0d0", display: "block" }}>
        {subtitle}
      </Typography>
    </Box>
  </Stack>
);

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [emailStatus, setEmailStatus] = useState(null); // null | checking | valid | notfound | invalid | error
  const [emailHelper, setEmailHelper] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isEmailValid = (email) =>
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/.test(email);

  useEffect(() => {
    if (!form.email) {
      setEmailStatus(null);
      setEmailHelper("");
      return;
    }
    if (!isEmailValid(form.email)) {
      setEmailStatus("invalid");
      setEmailHelper("❌ Please enter a valid email address.");
      return;
    }

    const timeout = setTimeout(async () => {
      setEmailStatus("checking");
      setEmailHelper("Checking user existence...");
      try {
        const res = await axios.post("/check-user", {
          email: form.email.trim(),
        });
        if (res.data?.exists) {
          setEmailStatus("valid");
          setEmailHelper("✅ Account found. You can send OTP.");
        } else {
          setEmailStatus("notfound");
          setEmailHelper("❌ No account found with this email.");
        }
      } catch (err) {
        setEmailStatus("error");
        setEmailHelper("⚠️ Server error while checking email.");
      }
    }, 600);

    return () => clearTimeout(timeout);
  }, [form.email]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSendOtp = async () => {
    if (emailStatus !== "valid")
      return setError("Please enter a valid registered email.");

    try {
      setLoading(true);
      await axios.post("/send-otp-email", { email: form.email.trim() });
      setSuccess("✅ OTP sent to your registered email.");
      setStep(2);
    } catch (err) {
      setError("Failed to send OTP. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!form.otp?.trim()) return setError("Please enter the OTP.");

    try {
      setLoading(true);
      const res = await axios.post("/verify-otp-email", {
        email: form.email.trim(),
        otp: form.otp.trim(),
      });
      if (res.data?.success) {
        setSuccess("✅ OTP verified. You can reset your password now.");
        setStep(3);
      } else {
        setError(res.data?.message || "Invalid OTP.");
      }
    } catch {
      setError("OTP verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if ((form.newPassword || "").length < 6)
      return setError("Password must be at least 6 characters.");
    if (form.newPassword !== form.confirmPassword)
      return setError("Passwords do not match.");

    try {
      setLoading(true);
      const payload = encryptData({
        email: form.email.trim(),
        newPassword: form.newPassword,
      });
      await axios.post("/reset-password", payload);
      setSuccess("✅ Password reset successfully. Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch {
      setError("Failed to reset password. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password | Royal GoldInd</title>
      </Helmet>

      <div
        className="container-fluid p-0"
        style={{
          backgroundImage: `url(${LoginBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "relative",
          color: "#fff",
        }}
      >
        <div className="row g-0" style={{ minHeight: "100vh" }}>
          {/* LEFT SECTION – same premium branding as Login */}
          <div className="col-12 col-md-6 d-flex align-items-center justify-content-center">
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(90deg, rgba(4,4,4,0.7), rgba(0,0,0,0.55))",
              }}
            />
            <Box
              sx={{
                zIndex: 2,
                textAlign: "left",
                width: "100%",
                maxWidth: 620,
                px: { xs: 3, md: 6 },
                py: { xs: 4, md: 6 },
                color: "#fff",
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <img
                  src={RoyalGoldIND}
                  alt="Royal GoldInd"
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 10,
                    border: "2px solid rgba(212,175,55,0.9)",
                    background: "rgba(0,0,0,0.25)",
                  }}
                />
                <Box>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 900, color: "#ffd766" }}
                  >
                    Royal GoldInd
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#d9d9d9" }}>
                    Secure. Premium. Growth-focused.
                  </Typography>
                </Box>
              </Stack>

              <Typography
                variant="h6"
                sx={{ mt: 2, mb: 1.5, fontWeight: 700, color: "#fff" }}
              >
                Recover your account securely
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: "#d0d0d0", mb: 2, lineHeight: 1.5 }}
              >
                Follow the guided steps to reset your password. We use
                time-limited OTP and encrypted transfers to protect your
                account.
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<Security />}
                    title="Safe Recovery"
                    subtitle="OTP & encrypted reset flow."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<BarChart />}
                    title="Clear Steps"
                    subtitle="Guided stepper with status feedback."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<TrendingUp />}
                    title="Quick Return"
                    subtitle="Get back to trading in minutes."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<CheckCircleOutline />}
                    title="Verified Support"
                    subtitle="Assisted account recovery if needed."
                  />
                </Grid>
              </Grid>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                sx={{ mt: 3, alignItems: { xs: "flex-start", sm: "center" } }}
              >
                <Chip
                  icon={<Stars sx={{ color: "#d4af37" }} />}
                  label="Rated 4.8 by users"
                  sx={{
                    bgcolor: "rgba(212,175,55,0.08)",
                    color: "#fff",
                    borderRadius: 2,
                  }}
                />
                <Chip
                  icon={<VerifiedUser sx={{ color: "#d4af37" }} />}
                  label="KYC & Compliance"
                  sx={{
                    bgcolor: "rgba(212,175,55,0.06)",
                    color: "#fff",
                    borderRadius: 2,
                  }}
                />
              </Stack>

              <Divider
                sx={{ my: 2.5, borderColor: "rgba(255,255,255,0.06)" }}
              />

              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#cfcfcf", mb: 0.5 }}
                  >
                    "Supportive recovery flow with clear steps — I got access
                    back within minutes."
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#a9a9a9" }}>
                    — Investors
                  </Typography>
                </Box>

                <Button
                  component={Link}
                  to="/signup"
                  variant="contained"
                  sx={{
                    bgcolor: "#d4af37",
                    color: "#000",
                    fontWeight: 800,
                    borderRadius: 2,
                    boxShadow: "0 8px 30px rgba(212,175,55,0.12)",
                    textTransform: "none",
                    mt: { xs: 2, sm: 0 },
                  }}
                >
                  Signup Now
                </Button>
              </Box>
            </Box>
          </div>

          {/* RIGHT SECTION – Form (styled like Login) */}
          <div className="col-12 col-md-6 d-flex align-items-center justify-content-center p-4">
            <Paper
              elevation={10}
              sx={{
                p: { xs: 3, md: 4 },
                width: "100%",
                maxWidth: 420,
                borderRadius: 4,
                background:
                  "linear-gradient(180deg, rgba(30,30,30,0.95), rgba(10,10,10,0.9))",
                color: "#fff",
                border: "1px solid rgba(212,175,55,0.35)",
                boxShadow: "0 0 35px rgba(212,175,55,0.25)",
                textAlign: "center",
                position: "relative",
              }}
            >
              {/* thin gold strip top (same style as Login) */}
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: 6,
                  background:
                    "linear-gradient(90deg, #b8860b, #ffd700, #b8860b, #d4af37)",
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  boxShadow: "0 -2px 10px rgba(212,175,55,0.25)",
                }}
              />

              <Box sx={{ mb: 2 }}>
                <img
                  src={RoyalGoldIND}
                  alt="logo"
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 12,
                    border: "2px solid rgba(212,175,55,0.9)",
                    background: "rgba(0,0,0,0.25)",
                    marginBottom: 12,
                  }}
                />
                <Typography
                  variant="h5"
                  sx={{ color: "#FFD700", fontWeight: 700 }}
                >
                  Forgot Password
                </Typography>
                <Typography variant="body2" sx={{ color: "#ccc", mb: 2 }}>
                  Recover your Royal GoldInd account
                </Typography>
              </Box>

              <Stepper
                activeStep={step - 1}
                alternativeLabel
                sx={{
                  mb: 3,
                  "& .MuiStepLabel-label": { color: "#FFD700" },
                  "& .MuiStepIcon-root.Mui-active": { color: "#FFD700" },
                  "& .MuiStepIcon-root.Mui-completed": { color: "#d4af37" },
                }}
              >
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.08)" }} />

              <Collapse in={!!success}>
                <Alert severity="success" sx={{ mb: 2 }}>
                  {success}
                </Alert>
              </Collapse>
              <Collapse in={!!error}>
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              </Collapse>

              {/* Step 1: Email */}
              {step === 1 && (
                <Box>
                  <TextField
                    label="Registered Email"
                    name="email"
                    fullWidth
                    value={form.email}
                    onChange={handleChange}
                    variant="outlined"
                    error={
                      emailStatus === "invalid" || emailStatus === "notfound"
                    }
                    helperText={emailHelper}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Mail sx={{ color: "#FFD700" }} />
                        </InputAdornment>
                      ),
                      endAdornment:
                        emailStatus === "checking" ? (
                          <CircularProgress
                            size={20}
                            sx={{ color: "#FFD700" }}
                          />
                        ) : emailStatus === "valid" ? (
                          <CheckCircleOutline sx={{ color: "#4CAF50" }} />
                        ) : emailStatus === "notfound" ? (
                          <CheckCircleOutline sx={{ color: "#F44336" }} />
                        ) : null,
                    }}
                    sx={{
                      mb: 2,
                      input: { color: "#fff" },
                      "& .MuiOutlinedInput-root fieldset": {
                        borderColor: "#555",
                      },
                      "& .MuiFormHelperText-root": {
                        color: "#FFD700",
                        fontSize: "0.8rem",
                      },
                    }}
                  />

                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleSendOtp}
                    disabled={loading || emailStatus !== "valid"}
                    sx={{
                      py: 1.2,
                      minHeight: 44,
                      background:
                        "linear-gradient(90deg, #d4af37, #ffd700, #d4af37)",
                      color: "#000 !important", // enforce visible text
                      fontWeight: 700,
                      fontSize: "1rem",
                      textTransform: "none",
                      letterSpacing: 0.4,
                      borderRadius: 2,
                      boxShadow: "0 0 15px rgba(255,215,0,0.3)",
                      transition: "all 0.18s ease",
                      "&:hover": {
                        background: "linear-gradient(90deg,#ffd700,#d4af37)",
                        color: "#000 !important",
                      },
                      "&.Mui-disabled": {
                        background:
                          "linear-gradient(90deg, #c9ab2f, #bfa52d, #c9ab2f) !important",
                        color: "#000 !important",
                        opacity: 0.95,
                        boxShadow: "none",
                        cursor: "not-allowed",
                      },
                      "& .MuiCircularProgress-root": {
                        color: "#000 !important",
                      },
                    }}
                  >
                    {loading ? <CircularProgress size={22} /> : "Send OTP"}
                  </Button>
                </Box>
              )}

              {/* Step 2: OTP */}
              {step === 2 && (
                <Box>
                  <TextField
                    label="Enter OTP"
                    name="otp"
                    fullWidth
                    value={form.otp}
                    onChange={handleChange}
                    variant="outlined"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Key sx={{ color: "#FFD700" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      mb: 2,
                      mt: 1,
                      input: { color: "#fff" },
                      "& .MuiOutlinedInput-root fieldset": {
                        borderColor: "#555",
                      },
                    }}
                  />

                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleVerifyOtp}
                    disabled={loading}
                    sx={{
                      py: 1.2,
                      minHeight: 44,
                      background:
                        "linear-gradient(90deg, #d4af37, #ffd700, #d4af37)",
                      color: "#000 !important",
                      fontWeight: 700,
                      fontSize: "1rem",
                      textTransform: "none",
                      letterSpacing: 0.4,
                      borderRadius: 2,
                      boxShadow: "0 0 15px rgba(255,215,0,0.3)",
                      "&:hover": {
                        background: "linear-gradient(90deg,#ffd700,#d4af37)",
                        color: "#000 !important",
                      },
                      "&.Mui-disabled": {
                        background:
                          "linear-gradient(90deg, #c9ab2f, #bfa52d, #c9ab2f) !important",
                        color: "#000 !important",
                        opacity: 0.95,
                        boxShadow: "none",
                        cursor: "not-allowed",
                      },
                      "& .MuiCircularProgress-root": {
                        color: "#000 !important",
                      },
                    }}
                  >
                    {loading ? <CircularProgress size={22} /> : "Verify OTP"}
                  </Button>
                </Box>
              )}

              {/* Step 3: Reset */}
              {step === 3 && (
                <Box>
                  <TextField
                    label="New Password"
                    name="newPassword"
                    fullWidth
                    type={showNewPassword ? "text" : "password"}
                    value={form.newPassword}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      mb: 2,
                      input: { color: "#fff" },
                      "& .MuiOutlinedInput-root fieldset": {
                        borderColor: "#555",
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: "#FFD700" }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowNewPassword((p) => !p)}
                            edge="end"
                          >
                            {showNewPassword ? (
                              <VisibilityOff sx={{ color: "#FFD700" }} />
                            ) : (
                              <Visibility sx={{ color: "#FFD700" }} />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    label="Confirm Password"
                    name="confirmPassword"
                    fullWidth
                    type={showConfirmPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      mb: 2,
                      input: { color: "#fff" },
                      "& .MuiOutlinedInput-root fieldset": {
                        borderColor: "#555",
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: "#FFD700" }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowConfirmPassword((p) => !p)}
                            edge="end"
                          >
                            {showConfirmPassword ? (
                              <VisibilityOff sx={{ color: "#FFD700" }} />
                            ) : (
                              <Visibility sx={{ color: "#FFD700" }} />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleResetPassword}
                    disabled={loading}
                    sx={{
                      py: 1.2,
                      minHeight: 44,
                      background:
                        "linear-gradient(90deg, #d4af37, #ffd700, #d4af37)",
                      color: "#000 !important",
                      fontWeight: 700,
                      fontSize: "1rem",
                      textTransform: "none",
                      letterSpacing: 0.4,
                      borderRadius: 2,
                      boxShadow: "0 0 15px rgba(255,215,0,0.3)",
                      transition: "all 0.18s ease",
                      "&:hover": {
                        background: "linear-gradient(90deg,#ffd700,#d4af37)",
                        color: "#000 !important",
                      },
                      "&.Mui-disabled": {
                        background:
                          "linear-gradient(90deg, #c9ab2f, #bfa52d, #c9ab2f) !important",
                        color: "#000 !important",
                        opacity: 0.95,
                        boxShadow: "none",
                        cursor: "not-allowed",
                      },
                      "& .MuiCircularProgress-root": {
                        color: "#000 !important",
                      },
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={22} />
                    ) : (
                      "Reset Password"
                    )}
                  </Button>
                </Box>
              )}

              <Typography
                variant="caption"
                sx={{
                  color: "#777",
                  fontSize: "0.75rem",
                  display: "block",
                  mt: 3,
                }}
              >
                © {new Date().getFullYear()} Royal GoldInd. All Rights Reserved.
              </Typography>
            </Paper>
          </div>
        </div>
      </div>
    </>
  );
}
