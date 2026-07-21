import React, { useState, useEffect } from "react";
import axios from "../utils/axiosConfig";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import SendIcon from "@mui/icons-material/Send";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTheme } from "@mui/material/styles";
import { Helmet } from "react-helmet-async";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Paper,
  Typography,
  Box,
  Button,
  Chip
} from "@mui/material";

const Wallet = () => {
  const [walletType, setWalletType] = useState("");
  const [address, setAddress] = useState("");
  const [transactionPassword, setTransactionPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [otpStatus, setOtpStatus] = useState("idle");
  const theme = useTheme();

  // ✅ User email extract
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const email = user?.email;

  // ✅ Fetch wallets
  useEffect(() => {
    const fetchWallets = async () => {
      try {
        const res = await axios.get("/wallet/my");
        setWallets(res.data.wallets || []);
      } catch (error) {
        console.error("Error fetching wallets:", error);
      }
    };
    fetchWallets();
  }, []);

  // ✅ Send OTP
  const handleSendOtp = async () => {
    try {
      setOtpStatus("sending");
      const res = await axios.post("/wallet/send-otp");
      alert(res.data.message || "OTP sent to your email");
      setOtpStatus("sent");
    } catch (error) {
      console.error("Error sending OTP:", error);
      alert(error.response?.data?.message || "Failed to send OTP");
      setOtpStatus("idle");
    }
  };

  // ✅ Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp) {
      alert("Enter OTP first");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post("/wallet/verify-otp", { otp });
      alert(res.data.message || "OTP Verified");
      setOtpStatus("verified");
    } catch (error) {
      console.error("Error verifying OTP:", error);
      alert(error.response?.data?.message || "Invalid OTP");
      setOtpStatus("sent");
    } finally {
      setLoading(false);
    }
  };


  // ✅ Add Wallet
  const handleAddWallet = async () => {
    if (!walletType || !address || !transactionPassword || !otp) {
      alert("Please complete all fields and verify OTP");
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post("/wallet/add", {
        walletType,
        address,
        transactionPassword,
        otp,   // ✅ ab OTP bhejna hai
      });
      setWallets([...wallets, res.data.wallet]);
      setAddress("");
      setTransactionPassword("");
      setOtp("");
      setWalletType("");
      setOtpStatus("idle");
      alert("Wallet added successfully");
    } catch (error) {
      console.error("Error adding wallet:", error);
      alert(error.response?.data?.message || "Failed to add wallet");
    } finally {
      setLoading(false);
    }
  };


  // ✅ Delete Wallet
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this wallet?")) return;
    try {
      await axios.delete(`/wallet/${id}`);
      setWallets(wallets.filter((w) => w._id !== id));
      alert("Wallet deleted successfully");
    } catch (error) {
      console.error("Error deleting wallet:", error);
      alert(error.response?.data?.message || "Failed to delete wallet");
    }
  };

  return (
    <div className="container py-4">
      <Helmet><title>Wallet | ROYAL GOLDIND</title></Helmet>
      <h4 className="fw-bold mb-4">Wallet</h4>

      {/* Form */}
      <div className="card shadow-sm border-0 mb-4 rounded-4" style={{
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
      }}>
        <div className="card-body" >
          <h6 className="fw-bold mb-4">Add New Wallet Address</h6>
          {/* Wallet Type */}
          <div className="row mb-3" >
            <div className="col-md-3 fw-bold" >Select Wallet</div>
            <div className="col-md-9">
              <select
                className="form-control rounded-pill"
                value={walletType}
                onChange={(e) => setWalletType(e.target.value)}
                style={{
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                }}
              >
                <option value="">Select Wallet</option>   {/* Placeholder */}
                <option value="USDT.BEP20">USDT.BEP20</option>
                {/* <option value="TLC">Trillioner (TLC)</option> */}
              </select>
            </div>
          </div>


          {/* Address */}
          <div className="row mb-3">
            <div className="col-md-3 fw-bold">Address</div>
            <div className="col-md-9">
              <input
                type="text"
                className="form-control rounded-pill"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                style={{
                  backgroundColor: theme.palette.background.paper,
                  color: theme.palette.text.primary,
                }}
              />
            </div>
          </div>

          {/* Transaction Password */}
          <div className="row mb-3">
            <div className="col-md-3 fw-bold">Transaction Password</div>
            <div className="col-md-9">
              <div className="input-group">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control rounded-start-pill"
                  value={transactionPassword}
                  onChange={(e) => setTransactionPassword(e.target.value)}
                  style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                  }}
                />
                <button
                  type="button"
                  className="btn btn-warning rounded-end-pill"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </button>
              </div>
            </div>
          </div>

          {/* OTP */}
          <div className="row mb-3">
            <div className="col-md-3 fw-bold">One Time Password</div>
            <div className="col-md-9">
              <div className="input-group" >
                <input
                  type="text"
                  className="form-control rounded-start-pill color-white"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  disabled={otpStatus === "idle" || otpStatus === "verified"} // ✅ idle me disabled
                  style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                  }}
                />


                {otpStatus === "idle" && (
                  <button
                    type="button"
                    className="btn btn-warning rounded-end-pill"
                    onClick={handleSendOtp}
                  >
                    <SendIcon fontSize="small" /> Send OTP
                  </button>
                )}

                {otpStatus === "sending" && (
                  <button
                    type="button"
                    className="btn btn-secondary rounded-end-pill"
                    disabled
                  >
                    Sending...
                  </button>
                )}

                {otpStatus === "sent" && (
                  <button
                    type="button"
                    className="btn btn-success rounded-end-pill"
                    onClick={handleVerifyOtp}
                  >
                    Verify
                  </button>
                )}

                {otpStatus === "verified" && (
                  <button
                    type="button"
                    className="btn btn-success rounded-end-pill"
                    disabled
                  >
                    <CheckCircleIcon fontSize="small" /> Verified
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Add Button */}
          <div className="row">
            <div className="col-md-3"></div>
            <div className="col-md-9">
              <button
                type="button"
                className="btn btn-warning rounded-pill px-4 fw-bold"
                onClick={handleAddWallet}
                disabled={loading || otpStatus !== "verified"}
              >
                {loading ? "Processing..." : "Add"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Wallet Table */}
      <Box sx={{ backgroundColor: theme.palette.background.paper, color: theme.palette.text.primary, borderRadius: 2, p: 2 }}>
        <Typography variant="h6" gutterBottom>My Wallets</Typography>

        <TableContainer component={Paper} sx={{ backgroundColor: theme.palette.background.paper }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>Wallet</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {wallets.length > 0 ? (
                wallets.map((w, index) => (
                  <TableRow key={w._id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{w.walletType}</TableCell>
                    <TableCell sx={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {w.address}
                    </TableCell>
                    <TableCell>{new Date(w.createdAt).toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip
                        label={w.status}
                        color={
                          w.status === "approved"
                            ? "success"
                            : w.status === "rejected"
                              ? "error"
                              : "warning"
                        }
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        onClick={() => handleDelete(w._id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No wallet added yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </div>
  );
};

export default Wallet;
