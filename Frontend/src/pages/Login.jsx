import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import { encryptData } from "../utils/encryption";
import ReCAPTCHA from "react-google-recaptcha";
import RoyalGoldIND from "../assets/image/RoyalGoldInd.png";
import { useUser } from "../context/UserContext";
import axios from "../utils/axiosConfig";
import LoginBg from "../assets/image/loginpage.jpg";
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
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  LockOutlined,
  PersonOutline,
  Security,
  BarChart,
  TrendingUp,
  Stars,
  VerifiedUser,
  CheckCircle,
  AccountBalanceWallet,
} from "@mui/icons-material";
import "bootstrap/dist/css/bootstrap.min.css";

const Feature = ({ icon, title, subtitle }) => (
  <Stack direction="row" spacing={2} alignItems="flex-start">
    <Avatar
      sx={{
        bgcolor: "rgba(212,175,55,0.12)",
        color: "#d4af37",
        width: { xs: 40, md: 48 },
        height: { xs: 40, md: 48 },
        boxShadow: "0 6px 18px rgba(212,175,55,0.12)",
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

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState("");
  const navigate = useNavigate();
  const { fetchUser } = useUser();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });
  const handleCaptcha = (value) => setCaptchaValue(value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!captchaValue) return setError("Please verify captcha.");

    const payload = encryptData({
      username: form.username.trim(),
      password: form.password.trim(),
      captcha: captchaValue,
    });

    try {
      setLoading(true);
      const res = await axios.post("/login", {
        ...payload,
        captchaToken: captchaValue,
      });
      const token = res.data.token;

      if (token) {
        localStorage.setItem("token", token);
        await fetchUser();
        navigate("/dashboard");
      } else {
        setError("Invalid response from server.");
      }
    } catch (err) {
      const msg = err.response?.data?.message;
      if (err.response?.status === 401) setError(msg || "Incorrect password.");
      else if (err.response?.status === 404) setError(msg || "User not found.");
      else if (err.response?.status === 400)
        setError(msg || "Invalid request or captcha failed.");
      else setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login | Royal GoldInd</title>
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

          {/* RIGHT SECTION – Login Form */}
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

              <Typography
                variant="h5"
                sx={{ color: "#FFD700", fontWeight: 700 }}
              >
                Welcome Back
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "#ccc", mb: 2, mt: 1, fontSize: "0.9rem" }}
              >
                Log in to your Royal GoldInd account
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2, fontSize: "0.85rem" }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit}>
                <TextField
                  label="User ID"
                  name="username"
                  fullWidth
                  margin="normal"
                  value={form.username}
                  onChange={handleChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutline sx={{ color: "#FFD700" }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiInputBase-input": { color: "#fff" },
                    "& .MuiOutlinedInput-root fieldset": {
                      borderColor: "#555",
                    },
                    "& .MuiOutlinedInput-root:hover fieldset": {
                      borderColor: "#FFD700",
                    },
                  }}
                />

                <TextField
                  label="Password"
                  name="password"
                  fullWidth
                  margin="normal"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined sx={{ color: "#FFD700" }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((prev) => !prev)}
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
                  sx={{
                    "& .MuiInputBase-input": { color: "#fff" },
                    "& .MuiOutlinedInput-root fieldset": {
                      borderColor: "#555",
                    },
                    "& .MuiOutlinedInput-root:hover fieldset": {
                      borderColor: "#FFD700",
                    },
                  }}
                />

                {/* Captcha */}
                <Box
                  sx={{
                    mt: 2,
                    mb: 2,
                    display: "flex",
                    justifyContent: "center",
                    transform: { xs: "scale(0.85)", md: "scale(0.9)" },
                    transformOrigin: "0 0",
                  }}
                >
                  <ReCAPTCHA
                    sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                    onChange={handleCaptcha}
                  />
                </Box>

                <Button
                  type="submit"
                  fullWidth
                  disabled={!captchaValue || loading}
                  sx={{
                    mt: 2,
                    py: 1.2,
                    fontWeight: 700,
                    fontSize: "1rem",
                    background:
                      "linear-gradient(90deg, #ffd700, #d4af37, #ffd700)",
                    color: "#000", // ensure visible text
                    letterSpacing: 1,
                    borderRadius: 2,
                    textShadow: "0 0 4px rgba(255,215,0,0.4)",
                    "&:hover": {
                      background:
                        "linear-gradient(90deg, #d4af37, #ffd700, #d4af37)",
                      transform: "scale(1.03)",
                      boxShadow: "0 0 18px rgba(255,215,0,0.35)",
                    },
                    "&:disabled": {
                      background: "linear-gradient(90deg, #b5a642, #8b8000)",
                      color: "#222", // dimmed but visible
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  {loading ? (
                    <CircularProgress
                      size={24}
                      sx={{
                        color: "#000", // spinner in black for contrast against gold
                      }}
                    />
                  ) : (
                    "LOGIN"
                  )}
                </Button>

                {/* Footer Links */}
                <Box
                  sx={{
                    mt: 3,
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                  }}
                >
                  <Link
                    to="/forgot-password"
                    style={{
                      color: "#FFD700",
                      fontSize: "0.85rem",
                      textDecoration: "none",
                    }}
                  >
                    Forgot Password?
                  </Link>
                  <Link
                    to="/signup"
                    style={{
                      color: "#FFD700",
                      fontSize: "0.85rem",
                      textDecoration: "none",
                    }}
                  >
                    Create Account
                  </Link>
                </Box>
              </Box>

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
};

export default Login;
