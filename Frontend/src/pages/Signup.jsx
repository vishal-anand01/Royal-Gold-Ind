import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Checkbox,
  Container,
  FormControlLabel,
  TextField,
  Typography,
  MenuItem,
  InputAdornment,
  IconButton,
  Paper,
  CircularProgress,
  Grid,
  Stack,
  Avatar,
  Divider,
  Chip,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Security,
  TrendingUp,
  BarChart,
  VerifiedUser,
  Stars,
  CheckCircle,
  AccountBalanceWallet,
} from "@mui/icons-material";
import { Helmet } from "react-helmet-async";
import RoyalGoldIND from "../assets/image/RoyalGoldInd.png";
import SignupImage from "../assets/image/signupbg.jpg";
import axios from "../utils/axiosConfig";

const countries = [
  "India",
  "United States",
  "Canada",
  "Germany",
  "United Kingdom",
  "Japan",
  "Russia",
  "China",
  "France",
  "Australia",
  "Brazil",
  "Argentina",
  "Switzerland",
  "Italy",
  "Kazakhstan",
  "Saudi Arabia",
  "Algeria",
  "New Zealand",
  "Indonesia",
  "Sweden",
  "Denmark",
  "South Korea",
  "Türkiye",
  "Spain",
  "Bangladesh",
  "Mexico",
  "Israel",
  "Belgium",
  "Netherlands",
  "Iran",
  "Poland",
  "Norway",
  "Austria",
  "Singapore",
  "Portugal",
  "United Arab Emirates",
  "Thailand",
  "Vietnam",
  "Finland",
  "Ukraine",
  "Greece",
  "Croatia",
  "Iceland",
  "Egypt",
  "Philippines",
  "South Africa",
  "Peru",
  "Chile",
  "Morocco",
  "Ireland",
  "Colombia",
];

const Feature = ({ icon, title, subtitle }) => (
  <Stack direction="row" spacing={2} alignItems="flex-start">
    <Avatar
      sx={{
        bgcolor: "rgba(212,175,55,0.12)",
        color: "#d4af37",
        width: { xs: 44, md: 52 },
        height: { xs: 44, md: 52 },
      }}
    >
      {icon}
    </Avatar>
    <Box sx={{ textAlign: "left" }}>
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 700, color: "#fff", lineHeight: 1.3 }}
      >
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: "#d0d0d0", display: "block" }}>
        {subtitle}
      </Typography>
    </Box>
  </Stack>
);

const Signup = () => {
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [otp, setOtp] = useState("");
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    country: "",
    contactNumber: "",
    email: "",
    password: "",
    confirmPassword: "",
    referredBy: "",
    agree: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      setForm((prev) => ({ ...prev, referredBy: ref }));
    }
  }, []);

  const handleChange = async (e) => {
    const { name, value, type, checked } = e.target;
    setFormErrors((prev) => ({ ...prev, [name]: "" }));

    if (name === "contactNumber") {
      const digits = value.replace(/\D/g, "");
      if (digits.length <= 10) {
        setForm((prev) => ({ ...prev, contactNumber: digits }));
      }
      return;
    }

    const newValue = type === "checkbox" ? checked : value;
    setForm((prev) => ({ ...prev, [name]: newValue }));

    if (name === "email") {
      setOtpSent(false);
      setEmailVerified(false);
      setOtp("");
      setSuccessMsg("");

      if (isValidEmail(value)) {
        setCheckingEmail(true);
        try {
          const res = await axios.post("/check-email", { email: value });
          setEmailExists(res.data.exists);
          setCheckingEmail(false);
          if (res.data.exists) {
            setFormErrors((prev) => ({
              ...prev,
              email: "This email is already registered.",
            }));
          }
        } catch {
          setCheckingEmail(false);
          setFormErrors((prev) => ({
            ...prev,
            email: "Error checking email.",
          }));
        }
      }
    }
  };

  const handleSendOtp = async () => {
    if (!isValidEmail(form.email)) return;
    setSendingOtp(true);
    setFormErrors((prev) => ({ ...prev, email: "" }));
    setSuccessMsg("");

    try {
      await axios.post("/send-otp-email", { email: form.email });
      setOtpSent(true);
      setSuccessMsg("otp");
    } catch {
      setFormErrors((prev) => ({ ...prev, email: "Failed to send OTP." }));
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const res = await axios.post("/verify-otp-email", {
        email: form.email,
        otp,
      });
      if (res.data.success) {
        setEmailVerified(true);
        setOtp("");
        setOtpSent(false);
        setSuccessMsg("verified");
      } else {
        setFormErrors((prev) => ({ ...prev, otp: "Invalid OTP." }));
      }
    } catch {
      setFormErrors((prev) => ({
        ...prev,
        otp: "OTP verification failed.",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    const required = [
      "fullName",
      "country",
      "contactNumber",
      "email",
      "password",
      "confirmPassword",
    ];
    for (let field of required) {
      if (!form[field]) newErrors[field] = "This field is required.";
    }

    if (!form.agree) newErrors.agree = "You must agree to the terms.";
    if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match.";
    if (!emailVerified) newErrors.email = "Please verify your email.";

    if (Object.keys(newErrors).length > 0) return setFormErrors(newErrors);

    try {
      const res = await axios.post("/signup", {
        ...form,
        referredBy: form.referredBy,
        role: "user",
      });
      if (res.data.message === "Signup successful") {
        setSuccessMsg("Signup successful! Redirecting...");
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (err) {
      setFormErrors({
        email: err.response?.data?.message || "Signup failed.",
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>Signup | Royal GoldInd</title>
      </Helmet>

      <div
        className="container-fluid p-0"
        style={{
          backgroundImage: `url(${SignupImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "relative",
          color: "#fff",
        }}
      >
        <div className="row g-0" style={{ minHeight: "100vh" }}>
          {/* LEFT SECTION – Premium Branding & Features */}
          <div className="col-12 col-md-6 d-flex align-items-center justify-content-center">
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(90deg, rgba(4,4,4,0.7), rgba(0,0,0,0.55))",
              }}
            ></div>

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
                    borderRadius: "10px",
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
                    Secure. Premium. Growth‑focused.
                  </Typography>
                </Box>
              </Stack>

              <Typography
                variant="h6"
                sx={{ mt: 2, mb: 1.5, fontWeight: 700, color: "#fff" }}
              >
                Empowering Digital Wealth & Investment Excellence
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: "#d0d0d0", mb: 2, lineHeight: 1.5 }}
              >
                A premium trading & portfolio platform designed for serious
                investors. Advanced security, smart insights, and personalised
                wealth strategies — all in a refined, performance-first
                experience.
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<Security />}
                    title="Bank‑grade Security"
                    subtitle="AES encryption, 2FA & secure cold storage."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<BarChart />}
                    title="Real‑time Insights"
                    subtitle="Live analytics, actionable charts & AI signals."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<TrendingUp />}
                    title="Portfolio Growth"
                    subtitle="Smart rebalancing & goal-based plans."
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Feature
                    icon={<AccountBalanceWallet />}
                    title="Fast Settlements"
                    subtitle="Quick deposits & transparent fees."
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
                <Chip
                  icon={<CheckCircle sx={{ color: "#d4af37" }} />}
                  label="Trusted Partners"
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
                    "Since switching to Royal GoldInd our portfolio returns and
                    reporting clarity have improved. The UI feels premium and
                    the support is top tier."
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#a9a9a9" }}>
                    — Investors
                  </Typography>
                </Box>
              </Box>
            </Box>
          </div>

          {/* RIGHT SIDE — Signup Form */}
          <div className="col-12 col-md-6 d-flex align-items-center justify-content-center p-4">
            <Paper
              elevation={10}
              sx={{
                p: { xs: 3, md: 4 },
                width: "100%",
                maxWidth: 440,
                borderRadius: 4,
                background:
                  "linear-gradient(180deg, rgba(30,30,30,0.95), rgba(10,10,10,0.9))",
                border: "1px solid rgba(212,175,55,0.35)",
                boxShadow: "0 0 35px rgba(212,175,55,0.25)",
                color: "#fff",
                zIndex: 3,
              }}
            >
              <Typography
                variant="h5"
                sx={{
                  color: "#FFD700",
                  fontWeight: 700,
                  mb: 1,
                  textAlign: "center",
                }}
              >
                Create Your Account
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "#ccc",
                  mb: 3,
                  textAlign: "center",
                  fontSize: "0.9rem",
                }}
              >
                Start your secure investment journey
              </Typography>

              <Box component="form" onSubmit={handleSubmit}>
                {/* Form fields same as before */}
                <TextField
                  fullWidth
                  label="Full Name"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  margin="normal"
                  error={!!formErrors.fullName}
                  helperText={formErrors.fullName}
                />

                <TextField
                  fullWidth
                  select
                  label="Country"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  margin="normal"
                  error={!!formErrors.country}
                  helperText={formErrors.country}
                >
                  {countries.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  fullWidth
                  label="Contact Number"
                  name="contactNumber"
                  value={form.contactNumber}
                  onChange={handleChange}
                  margin="normal"
                  error={!!formErrors.contactNumber}
                  helperText={formErrors.contactNumber}
                />

                {/* Email + OTP section */}
                <div className="row align-items-center">
                  {!emailVerified ? (
                    otpSent ||
                    !isValidEmail(form.email) ||
                    checkingEmail ||
                    emailExists ? (
                      <div className="col-12">
                        <TextField
                          fullWidth
                          label="Email Address"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          margin="normal"
                          required
                          disabled={emailVerified}
                          error={!!formErrors.email}
                          helperText={
                            formErrors.email ||
                            (checkingEmail ? "Checking email..." : "")
                          }
                        />
                      </div>
                    ) : (
                      <>
                        <div className="col-md-8">
                          <TextField
                            fullWidth
                            label="Email Address"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            margin="normal"
                            required
                          />
                        </div>
                        <div className="col-md-4">
                          <Button
                            variant="outlined"
                            onClick={handleSendOtp}
                            fullWidth
                            sx={{
                              mt: 2,
                              borderColor: "#FFD700",
                              color: "#FFD700",
                              "&:hover": { bgcolor: "rgba(255,215,0,0.1)" },
                            }}
                            disabled={sendingOtp}
                          >
                            {sendingOtp ? (
                              <CircularProgress
                                size={18}
                                sx={{ color: "#FFD700" }}
                              />
                            ) : (
                              "Send OTP"
                            )}
                          </Button>
                        </div>
                      </>
                    )
                  ) : (
                    <div className="col-12">
                      <TextField
                        fullWidth
                        label="Email Address"
                        value={form.email}
                        margin="normal"
                        required
                        disabled
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <Typography
                                sx={{ color: "green", fontWeight: 600 }}
                              >
                                ✔ Verified
                              </Typography>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </div>
                  )}
                </div>

                {otpSent && !emailVerified && (
                  <div className="row align-items-center mt-2">
                    <div className="col-md-8">
                      <TextField
                        fullWidth
                        label="Enter OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        error={!!formErrors.otp}
                        helperText={formErrors.otp}
                      />
                    </div>
                    <div className="col-md-4">
                      <Button
                        variant="contained"
                        onClick={handleVerifyOtp}
                        fullWidth
                        sx={{
                          background:
                            "linear-gradient(90deg, #ffd700, #d4af37, #ffd700)",
                          color: "#000",
                          "&:hover": {
                            background:
                              "linear-gradient(90deg, #d4af37, #ffd700, #d4af37)",
                          },
                        }}
                      >
                        Verify OTP
                      </Button>
                    </div>
                  </div>
                )}

                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  margin="normal"
                  error={!!formErrors.password}
                  helperText={formErrors.password}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((p) => !p)}
                          edge="end"
                        >
                          {showPassword ? (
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
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  margin="normal"
                  error={!!formErrors.confirmPassword}
                  helperText={formErrors.confirmPassword}
                />

                <TextField
                  fullWidth
                  label="Referral By"
                  name="referredBy"
                  value={form.referredBy}
                  onChange={handleChange}
                  margin="normal"
                  disabled={!!form.referredBy} // URL से आया है तो edit नहीं करेगा
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.agree}
                      onChange={handleChange}
                      name="agree"
                      color="primary"
                      sx={{ color: "#FFD700" }}
                    />
                  }
                  label={
                    <Typography variant="body2">
                      I agree to the{" "}
                      <a href="#" style={{ color: "#FFD700" }}>
                        Terms & Conditions
                      </a>
                    </Typography>
                  }
                  sx={{ mt: 2 }}
                />

                {formErrors.agree && (
                  <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                    {formErrors.agree}
                  </Typography>
                )}

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  sx={{
                    mt: 3,
                    py: 1.2,
                    fontWeight: "bold",
                    background:
                      "linear-gradient(90deg, #ffd700, #d4af37, #ffd700)",
                    color: "#000",
                    "&:hover": {
                      background:
                        "linear-gradient(90deg, #d4af37, #ffd700, #d4af37)",
                    },
                  }}
                >
                  Register Now
                </Button>

                {/* Bottom Links — aligned left/right */}
                <Box
                  sx={{
                    mt: 3,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    color: "#ccc",
                    fontSize: "0.9rem",
                    flexWrap: "wrap",
                  }}
                >
                  {/* Left — Already a member */}
                  <Typography variant="body2" sx={{ color: "#ccc" }}>
                    Already a member?{" "}
                    <Link
                      to="/login"
                      style={{
                        color: "#FFD700",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      Sign in
                    </Link>
                  </Typography>

                  {/* Right — Forgot Password */}
                  <Typography variant="body2" sx={{ color: "#ccc" }}>
                    <Link
                      to="/forgot-password"
                      style={{
                        color: "#FFD700",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      Forgot Password?
                    </Link>
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;
