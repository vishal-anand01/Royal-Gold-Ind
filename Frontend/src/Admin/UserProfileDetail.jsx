// Frontend/src/Admin/UserProfileDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../utils/axiosConfig";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Card,
  CardContent,
  Avatar,
  Typography,
  Button,
  Grid,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Paper,
  IconButton,
  Menu,
  MenuItem,
  Modal,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  FormControl,
  Select,
  Divider,
} from "@mui/material";

import { HourglassEmpty as HourglassEmptyIcon } from "@mui/icons-material";
import Collapse from "@mui/material/Collapse";

import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import { Form } from "react-bootstrap";
import { useTheme } from "@mui/material/styles";

const UserProfileDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [editUserModal, setEditUserModal] = useState(false);

  const [wallets, setWallets] = useState([]);
  const [banks, setBanks] = useState([]);

  const [editBankModal, setEditBankModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [menuWalletId, setMenuWalletId] = useState(null);
  const [menuBankId, setMenuBankId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [openRow, setOpenRow] = useState(null);
  const openMenu = Boolean(anchorEl);

  const theme = useTheme();
  const [withdrawHistory, setWithdrawHistory] = useState([]);
  const [menuWithdrawId, setMenuWithdrawId] = useState(null);

  const API_BASE = import.meta.env.VITE_API_BASE_URL.replace("/api", "");

  const summaryColors = [
    theme.palette.primary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.info.main,
    theme.palette.error.main,
    theme.palette.secondary.main,
  ];

  const [teamBusiness, setTeamBusiness] = useState({
    totalDirect: 0,
    totalTeamIncome: 0,
    totalTeamWithdrawal: 0,
    teamMembers: [],
  });

  // ---------------- FETCH DATA ----------------
  const fetchUser = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data.user);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch user");
      navigate("/admin/users");
    }
  };

  useEffect(() => {
    fetchUser();
    return () => {
      if (previewImage && typeof previewImage === "object")
        URL.revokeObjectURL(previewImage);
    };
  }, [id]);

  // ---------------- FILE CHANGE ----------------
  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPreviewImage(f);
    setUser((u) => ({ ...u, profileImage: f }));
  };

  // ---------------- UPDATE USER ----------------
  const handleUpdateUser = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("fullName", user.fullName ?? "");
      formData.append("username", user.username ?? "");
      formData.append("contactNumber", user.contactNumber ?? "");
      formData.append("country", user.country ?? "");
      formData.append("role", user.role ?? "");
      formData.append("referredBy", user.referredBy ?? "");
      if (user.profileImage instanceof File)
        formData.append("profileImage", user.profileImage);

      await axios.put(`/users/${user._id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("User updated successfully");
      setEditUserModal(false);
      fetchUser();
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  // ---------------- DELETE USER ----------------
  const handleDeleteUser = async () => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("User deleted successfully");
      navigate("/admin/users");
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  // ---------------- DASHBOARD DATA ----------------

  const [dashboard, setDashboard] = useState({
    summary: {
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
    },
    wallets: [
      { type: "Income Wallet", amount: 0 },
      { type: "Package Wallet", amount: 0 },
      { type: "Topup Wallet", amount: 0 },
      { type: "Capital Wallet", amount: 0 },
      { type: "Cross Wallet", amount: 0 },
      { type: "Gift TLC Wallet", amount: 0 },
      { type: "Gift TLC New Wallet", amount: 0 },
    ],
    tradingData: [
      { label: "TLC 2.0 REDEEM WALLET", amount: 0 },
      { label: "TLC 2.0 STAKE WALLET", amount: 0 },
      { label: "TLC 2.0 WALLET", amount: 0 },
      { label: "TLC 2.0 ICO WALLET", amount: 0 },
      { label: "TLC INCOME WALLET", amount: 0 },
      { label: "TLC PACKAGE WALLET", amount: 0 },
      { label: "TLC STAKE WALLET", amount: 0 },
      { label: "TLC BUY/SELL WALLET", amount: 0 },
    ],
  });

  // ---------------- FETCH DASHBOARD ----------------
  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`/admin/user-dashboard/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDashboard({
        summary: res.data.summary,
        wallets: res.data.wallets,
        tradingData: res.data.tradingData,
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchDashboard();
  }, [id]);
  // ---------------- EDIT / SAVE ----------------
  const handleEdit = () => {
    setEditData(JSON.parse(JSON.stringify(dashboard)));
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `/admin/user-dashboard/${id}`,
        {
          summary: editData.summary,
          wallets: editData.wallets,
          tradingData: editData.tradingData,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDashboard({
        summary: res.data.summary,
        wallets: res.data.wallets,
        tradingData: res.data.tradingData,
      });
      setShowModal(false);
      alert("Dashboard updated successfully");
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  const fetchTeamBusiness = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`/admin/team/business/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTeamBusiness(res.data);
    } catch (err) {
      console.error("Team Business Fetch Error:", err);
    }
  };

  // ---------- Withdraw History ----------
  const fetchWithdrawHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/admin/withdrawals");
      const userWithdrawals = res.data.filter((w) => w.userId?._id === id);
      setWithdrawHistory(userWithdrawals);
    } catch (err) {
      console.error("Fetch withdrawal history error:", err);
    }
  };

  const handleWithdrawalStatusChange = async (withdrawId, status) => {
    try {
      await axios.put(`/admin/withdrawals/${withdrawId}/status`, { status });
      fetchWithdrawHistory();
      alert(`Withdrawal ${status} successfully`);
    } catch (err) {
      console.error("Status Update Error:", err);

      const errorMessage =
        err.response?.data?.message ||
        "⚠ Failed to update status. Please try again later.";

      alert(errorMessage);
    }
  };

  const handleWithdrawalDelete = async (withdrawId) => {
    if (!window.confirm("Are you sure to delete this withdrawal request?"))
      return;
    try {
      await axios.delete(`/admin/withdrawals/${withdrawId}`);
      fetchWithdrawHistory();
      alert("Withdrawal deleted successfully");
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleMenuOpen = (e, id) => {
    setAnchorEl(e.currentTarget);
    setMenuWithdrawId(id);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuWithdrawId(null);
  };

  useEffect(() => {
    fetchUser();
    fetchDashboard();
    fetchWithdrawHistory();
    fetchTeamBusiness();

    return () => {
      if (previewImage && typeof previewImage === "object") {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [id]);

  if (!user)
    return (
      <Box p={4} textAlign="center">
        Loading user data...
      </Box>
    );

  return (
    <Box p={3}>
      <Helmet>
        <title>{user.fullName} - Profile Details | ROYAL GOLDIND</title>
      </Helmet>
      {/* -------- USER INFO CARD -------- */}
      <Card sx={{ mb: 4, boxShadow: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3} textAlign="center">
              <Avatar
                src={
                  previewImage
                    ? URL.createObjectURL(previewImage)
                    : user.profileImage
                    ? user.profileImage.startsWith("http")
                      ? user.profileImage
                      : `${API_BASE}/uploads/${user.profileImage}`
                    : ""
                }
                alt="profile"
                sx={{ width: 120, height: 120, mb: 2, mx: "auto" }}
              />

              {/* <Button variant="contained" component="label" size="small">Upload
                <input hidden type="file" onChange={onFileChange} />
              </Button> */}
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1">
                <strong>User Id:</strong> {user.userId}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Full Name:</strong> {user.fullName}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Email:</strong> {user.username}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Contact:</strong> {user.contactNumber}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Country:</strong> {user.country}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Role:</strong> {user.role}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Referred By:</strong> {user.referredBy}
              </Typography>
            </Grid>
            <Grid item xs={12} md={3} textAlign="right">
              <Button
                variant="contained"
                sx={{ mr: 1 }}
                onClick={() => setEditUserModal(true)}
              >
                Edit
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={handleDeleteUser}
              >
                Delete
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* -------- EDIT USER MODAL -------- */}
      <Dialog
        open={editUserModal}
        onClose={() => setEditUserModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit User</DialogTitle>

        <DialogContent dividers sx={{ maxHeight: "70vh", overflowY: "auto" }}>
          <Grid container spacing={2}>
            <Grid
              item
              xs={12}
              sm={4}
              display="flex"
              flexDirection="column"
              alignItems="center"
            >
              <Avatar
                alt="profile"
                src={
                  previewImage
                    ? URL.createObjectURL(previewImage)
                    : user.profileImage
                    ? user.profileImage.startsWith("http")
                      ? user.profileImage
                      : `${import.meta.env.VITE_API_BASE_URL}/uploads/${
                          user.profileImage
                        }`
                    : undefined
                }
                sx={{ width: 120, height: 120, mb: 2 }}
              />

              <Button variant="contained" component="label" size="small">
                Upload Image
                <input hidden type="file" onChange={onFileChange} />
              </Button>
            </Grid>

            <Grid item xs={12} sm={8}>
              <TextField
                fullWidth
                label="User ID"
                value={user.userId}
                onChange={(e) => setUser({ ...user, userId: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Full Name"
                value={user.fullName}
                onChange={(e) => setUser({ ...user, fullName: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Email"
                value={user.username}
                onChange={(e) => setUser({ ...user, username: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Contact Number"
                value={user.contactNumber}
                onChange={(e) =>
                  setUser({ ...user, contactNumber: e.target.value })
                }
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Country"
                value={user.country}
                onChange={(e) => setUser({ ...user, country: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Role"
                value={user.role}
                onChange={(e) => setUser({ ...user, role: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Referred By"
                value={user.referredBy}
                onChange={(e) =>
                  setUser({ ...user, referredBy: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setEditUserModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateUser}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---------- Summary (Admin View) ---------- */}
      <div
        className="card p-3 mb-4 shadow"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Summary</h5>
          <button className="btn btn-light btn-sm" onClick={handleEdit}>
            Edit
          </button>
        </div>

        {/* Top Cards */}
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
                <h4 className="fw-bold">$ {dashboard.summary.totalIncome}</h4>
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
                <h4 className="fw-bold">
                  $ {dashboard.summary.totalWithdrawal}
                </h4>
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
                <h4 className="fw-bold">
                  $ {dashboard.summary.totalTransferSent}
                </h4>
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
                  $ {dashboard.summary.totalTransferReceived || 0}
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
                  minHeight: "100px",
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
                  <h6 style={{ minHeight: "40px" }}>{item.label}</h6>

                  <h5 className="fw-bold" style={{ marginTop: "10px" }}>
                    $
                    {dashboard.summary?.[item.key]
                      ? Number(dashboard.summary[item.key]).toFixed(2)
                      : "0.00"}
                  </h5>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- GOLD WALLET (Admin View) ---------- */}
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
          🏅 Gold Wallet (Admin View)
        </div>

        {/* Wallet Values */}
        <div
          className="d-flex flex-wrap justify-content-between align-items-center mt-4"
          style={{ gap: "20px" }}
        >
          {/* Available Balance */}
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
              style={{ color: theme.palette.success.main }}
            >
              ${dashboard.summary?.totalIncome?.toLocaleString() || 0}
            </h4>
          </div>

          {/* Auto Conversion */}
          <div
            className="p-3 flex-fill text-center shadow-sm"
            style={{
              background: theme.palette.mode === "dark" ? "#1e1e1e" : "#fff",
              borderRadius: "10px",
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <h6 className="mb-1">Gold Wallet Balance</h6>

            <h4
              className="fw-bold"
              style={{ color: theme.palette.warning.main }}
            >
              🪙 {(dashboard.summary?.totalIncome / 120).toFixed(3)} g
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

      {/* ---------- Edit Modal ---------- */}
      <Modal open={showModal} onClose={() => setShowModal(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "95%", sm: 600 },
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 3,
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <Typography variant="h6" mb={2} fontWeight="bold" textAlign="center">
            ✏️ Edit Dashboard
          </Typography>

          {/* ---------- Summary ---------- */}
          <Typography
            variant="subtitle1"
            mt={1}
            fontWeight="bold"
            color="primary"
          >
            Summary
          </Typography>

          <Grid container spacing={2} mt={1}>
            {Object.entries(editData?.summary || {}).map(
              ([key, value], idx) => {
                // ✅ Read-only fields
                const isReadOnly =
                  key === "totalIncome" ||
                  key === "totalWithdrawal" ||
                  key === "grossIncome" ||
                  key === "totalTransferSent" ||
                  key === "totalTransferReceived";

                return (
                  <Grid item xs={12} sm={6} key={idx}>
                    <TextField
                      label={key.replace(/([A-Z])/g, " $1")}
                      type="number"
                      fullWidth
                      size="small"
                      value={value}
                      InputProps={{ readOnly: isReadOnly }}
                      sx={{
                        "& .MuiInputBase-input.Mui-disabled": {
                          WebkitTextFillColor: "#555", // greyed out readonly fields
                        },
                      }}
                      onChange={(e) => {
                        if (isReadOnly) return; // ❌ block edit
                        setEditData((prev) => {
                          const updated = {
                            ...prev,
                            summary: {
                              ...prev.summary,
                              [key]: Number(e.target.value) || 0,
                            },
                          };

                          // ✅ auto calculate totalIncome
                          const s = updated.summary;
                          const totalIncome =
                            (s.levelIncome || 0) +
                            (s.compoundingIncome || 0) +
                            (s.clubIncome || 0) +
                            (s.matchingIncome || 0) +
                            (s.stakingMatchingIncome || 0) +
                            (s.ibIncome || 0) +
                            (s.achievementIncome || 0) +
                            (s.tradingProfitIncome || 0) +
                            (s.rewardIncome || 0) +
                            (s.stakingIncome || 0);

                          updated.summary.totalIncome = totalIncome;

                          // ✅ auto calculate grossIncome
                          updated.summary.grossIncome =
                            totalIncome - (s.totalWithdrawal || 0);

                          return updated;
                        });
                      }}
                    />
                  </Grid>
                );
              }
            )}
          </Grid>

          {/* ---------- Buttons ---------- */}
          <Box mt={4} display="flex" justifyContent="flex-end" gap={2}>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => setShowModal(false)}
              sx={{ borderRadius: 2, textTransform: "none" }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="success"
              onClick={handleSave}
              sx={{ borderRadius: 2, textTransform: "none" }}
            >
              💾 Save Changes
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* ---------- TEAM BUSINESS (Admin View) ---------- */}
      <Box
        sx={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          borderRadius: 2,
          p: 3,
          boxShadow: 3,
          mb: 4,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
          👥 Team Business (Admin View)
        </Typography>

        {/* Summary Cards */}
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <Card
              className="p-3 text-center shadow-sm"
              sx={{ borderRadius: 3 }}
            >
              <h6>Total Direct Referrals</h6>
              <h3 className="fw-bold">{teamBusiness.totalDirect}</h3>
            </Card>
          </div>

          <div className="col-md-4">
            <Card
              className="p-3 text-center shadow-sm"
              sx={{ borderRadius: 3 }}
            >
              <h6>Total Team Income</h6>
              <h3 className="fw-bold text-success">
                ${teamBusiness.totalTeamIncome}
              </h3>
            </Card>
          </div>

          <div className="col-md-4">
            <Card
              className="p-3 text-center shadow-sm"
              sx={{ borderRadius: 3 }}
            >
              <h6>Total Team Withdrawal</h6>
              <h3 className="fw-bold text-danger">
                ${teamBusiness.totalTeamWithdrawal}
              </h3>
            </Card>
          </div>
        </div>

        {/* Team Table */}
        <Card className="p-3 shadow-sm" sx={{ borderRadius: 3 }}>
          <h6 className="fw-bold mb-3">Team Members</h6>

          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Total Income</th>
                  <th>Withdrawal</th>
                  <th>Country</th>
                  <th>Joined</th>
                </tr>
              </thead>

              <tbody>
                {teamBusiness.teamMembers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-3">
                      No team members found.
                    </td>
                  </tr>
                ) : (
                  teamBusiness.teamMembers.map((m) => (
                    <tr key={m.userId}>
                      <td className="fw-bold">{m.userId}</td>
                      <td>{m.fullName}</td>
                      <td className="text-success fw-bold">${m.totalIncome}</td>
                      <td className="text-danger fw-bold">
                        ${m.totalWithdrawal}
                      </td>
                      <td>{m.country}</td>
                      <td>{new Date(m.joinDate).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </Box>

      {/* // ---------- Withdrawal History UI ---------- */}

      {/* // ---------- Withdrawal History UI (Final) ---------- */}
      <Box
        sx={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          borderRadius: 2,
          p: 2,
          boxShadow: 2,
          mt: 5,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: "bold",
            mb: 2,
            py: 1,
            borderRadius: 1,
          }}
        >
          💸 Withdrawal History
        </Typography>

        <TableContainer
          component={Paper}
          sx={{
            backgroundColor: theme.palette.background.paper,
            borderRadius: 2,
            boxShadow: 1,
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.action.hover }}>
                <TableCell align="center">Amount</TableCell>
                <TableCell align="center">Withdrawal Method</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Requested At</TableCell>
                <TableCell align="center">Details</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {withdrawHistory.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    align="center"
                    sx={{ py: 3, color: theme.palette.text.secondary }}
                  >
                    No withdrawals found
                  </TableCell>
                </TableRow>
              ) : (
                withdrawHistory.map((w, index) => (
                  <React.Fragment key={w._id}>
                    <TableRow hover>
                      {/* 💰 Amount */}
                      <TableCell
                        align="center"
                        sx={{
                          fontWeight: "bold",
                          color:
                            w.status === "approved"
                              ? theme.palette.success.main
                              : w.status === "rejected"
                              ? theme.palette.error.main
                              : theme.palette.warning.main,
                        }}
                      >
                        {w.withdrawalMethod === "GOLD_WALLET"
                          ? `🪙 ${w.amount.toFixed(3)} g`
                          : `₹ ${Number(w.amount).toLocaleString()}`}
                      </TableCell>

                      {/* 🏦 Withdrawal Method */}
                      <TableCell align="center">
                        {w.withdrawalMethod === "BANK"
                          ? "🏦 Bank Transfer"
                          : w.withdrawalMethod === "USDT_BEP20"
                          ? "💲 USDT (BEP20)"
                          : w.withdrawalMethod === "USDT_TRC20"
                          ? "💲 USDT (TRC20)"
                          : w.withdrawalMethod === "GOLD_WALLET"
                          ? "🏅 Gold Wallet Balance"
                          : "N/A"}
                      </TableCell>

                      {/* 🟢 Status */}
                      <TableCell align="center">
                        {w.status === "pending" && (
                          <Chip
                            icon={<HourglassEmptyIcon />}
                            label="Pending"
                            color="warning"
                            size="small"
                          />
                        )}
                        {w.status === "approved" && (
                          <Chip
                            icon={<CheckCircleIcon />}
                            label="Approved"
                            color="success"
                            size="small"
                          />
                        )}
                        {w.status === "rejected" && (
                          <Chip
                            icon={<CancelIcon />}
                            label="Rejected"
                            color="error"
                            size="small"
                          />
                        )}
                      </TableCell>

                      {/* 🕒 Requested Date */}
                      <TableCell align="center">
                        {new Date(w.createdAt).toLocaleString("en-IN")}
                      </TableCell>

                      {/* 📂 Details (Bank Info Toggle) */}
                      <TableCell align="center">
                        {w.withdrawalMethod === "BANK" ? (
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
                        ) : (
                          "-"
                        )}
                      </TableCell>

                      {/* ⋮ Actions */}
                      <TableCell align="center">
                        <IconButton onClick={(e) => handleMenuOpen(e, w._id)}>
                          <MoreVertIcon />
                        </IconButton>
                        <Menu
                          anchorEl={anchorEl}
                          open={openMenu && menuWithdrawId === w._id}
                          onClose={handleMenuClose}
                        >
                          <MenuItem
                            onClick={() => {
                              handleWithdrawalStatusChange(w._id, "approved");
                              handleMenuClose();
                            }}
                          >
                            ✅ Approve
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              handleWithdrawalStatusChange(w._id, "pending");
                              handleMenuClose();
                            }}
                          >
                            ⏳ Pending
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              handleWithdrawalStatusChange(w._id, "rejected");
                              handleMenuClose();
                            }}
                          >
                            ❌ Reject
                          </MenuItem>
                          <Divider />
                          <MenuItem
                            onClick={() => {
                              handleWithdrawalDelete(w._id);
                              handleMenuClose();
                            }}
                            sx={{ color: "red" }}
                          >
                            🗑️ Delete
                          </MenuItem>
                        </Menu>
                      </TableCell>
                    </TableRow>

                    {/* 🔽 Expandable Bank Details */}
                    {w.withdrawalMethod === "BANK" && (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          sx={{
                            py: 0,
                            border: "none",
                            backgroundColor: theme.palette.action.hover,
                          }}
                        >
                          <Collapse
                            in={openRow === index}
                            timeout={300}
                            unmountOnExit
                          >
                            <Box sx={{ p: 2, pl: 5 }}>
                              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                <strong>🏦 Bank Details:</strong>
                              </Typography>
                              <Typography variant="body2">
                                <strong>Account Holder:</strong>{" "}
                                {w.bankDetails?.accountHolderName || "-"}
                              </Typography>
                              <Typography variant="body2">
                                <strong>Bank Name:</strong>{" "}
                                {w.bankDetails?.bankName || "-"}
                              </Typography>
                              <Typography variant="body2">
                                <strong>Account Number:</strong>{" "}
                                {w.bankDetails?.accountNumber || "-"}
                              </Typography>
                              <Typography variant="body2">
                                <strong>IFSC Code:</strong>{" "}
                                {w.bankDetails?.ifscCode || "-"}
                              </Typography>
                              <Typography variant="body2">
                                <strong>Branch:</strong>{" "}
                                {w.bankDetails?.branchName || "-"}
                              </Typography>
                              {w.notes && (
                                <Typography
                                  variant="body2"
                                  sx={{ mt: 1, fontStyle: "italic" }}
                                >
                                  <strong>Notes:</strong> {w.notes}
                                </Typography>
                              )}
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default UserProfileDetail;
