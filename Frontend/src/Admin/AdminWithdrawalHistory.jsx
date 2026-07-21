import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  TableHead,
  Paper,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  CircularProgress,
  Alert,
  Collapse,
} from "@mui/material";

import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";

const AdminWithdrawalManagement = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuWithdrawId, setMenuWithdrawId] = useState(null);
  const [openRow, setOpenRow] = useState(null);
  const [loading, setLoading] = useState(false);

  const openMenu = Boolean(anchorEl);

  // Fetch all withdrawals
  const fetchWithdrawals = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/admin/withdrawals");
      setWithdrawals(res.data || []);
    } catch (err) {
      console.error("Failed to fetch withdrawals:", err);
    } finally {
      setLoading(false);
    }
  };

  // Update Status
  const updateStatus = async (withdrawId, status) => {
    try {
      await axios.put(`/admin/withdrawals/${withdrawId}/status`, { status });
      fetchWithdrawals();
      alert(`Status updated to "${status}"`);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  // Delete withdrawal
  const deleteWithdrawal = async (withdrawId) => {
    if (!window.confirm("Are you sure you want to delete this request?")) return;
    try {
      await axios.delete(`/admin/withdrawals/${withdrawId}`);
      fetchWithdrawals();
      alert("Deleted successfully");
    } catch (err) {
      alert("Failed to delete");
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const getAmountDisplay = (w) => {
    if (w.amountType === "GOLD" || w.withdrawalMethod === "GOLD_WALLET") {
      return `🪙 ${w.amount.toFixed(3)} g`;
    }
    return `$ ${Number(w.amount).toLocaleString()}`;
  };

  const getMethodLabel = (m) =>
    ({
      BANK: "🏦 Bank Transfer",
      USDT_BEP20: "💰 USDT (BEP20)",
      USDT_TRC20: "💵 USDT (TRC20)",
      GOLD_WALLET: "🏅 Gold Wallet Balance",
    }[m] || "-");

  if (loading)
    return (
      <Box sx={{ textAlign: "center", mt: 5 }}>
        <CircularProgress color="primary" />
      </Box>
    );

  if (withdrawals.length === 0)
    return (
      <Alert severity="info" sx={{ mt: 4, mx: 3 }}>
        No withdrawal requests found.
      </Alert>
    );

  return (
    <Box p={{ xs: 1, sm: 3 }}>
      <Helmet>
        <title>Admin Withdrawals | ROYAL GOLDIND</title>
      </Helmet>

      <Typography
        variant="h5"
        align="center"
        sx={{
          fontWeight: "bold",
          backgroundColor: "#1565c0",
          color: "white",
          p: 1.2,
          borderRadius: 1,
          mb: 3,
          boxShadow: "0 3px 10px rgba(0,0,0,0.2)",
        }}
      >
        💸 Withdrawal Management (Admin)
      </Typography>

      <TableContainer component={Paper} sx={{ borderRadius: 3, overflow: "hidden" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Method</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Details</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {withdrawals.map((w, index) => (
              <React.Fragment key={w._id}>
                <TableRow>
                  {/* User Info */}
                  <TableCell>
                    <b>{w.userId?.fullName}</b> <br />
                    <small>({w.userId?.username})</small> <br />
                    <small style={{ color: "#666" }}>{w.userId?.email}</small>
                  </TableCell>

                  {/* Amount */}
                  <TableCell sx={{ fontWeight: "bold"}}>
                    {getAmountDisplay(w)}
                  </TableCell>

                  {/* Method */}
                  <TableCell>{getMethodLabel(w.withdrawalMethod)}</TableCell>

                  {/* Status */}
                  <TableCell>
                    <Chip
                      label={
                        w.status === "approved"
                          ? "Approved"
                          : w.status === "rejected"
                          ? "Rejected"
                          : "Pending"
                      }
                      color={
                        w.status === "approved"
                          ? "success"
                          : w.status === "rejected"
                          ? "error"
                          : "warning"
                      }
                    />
                  </TableCell>

                  {/* Date */}
                  <TableCell>
                    {new Date(w.createdAt).toLocaleString("en-IN")}
                  </TableCell>

                  {/* Expandable Details */}
                  <TableCell align="center">
                    {(w.withdrawalMethod === "BANK" ||
                      w.withdrawalMethod === "USDT_BEP20" ||
                      w.withdrawalMethod === "USDT_TRC20") && (
                      <IconButton onClick={() => setOpenRow(openRow === index ? null : index)}>
                        {openRow === index ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                      </IconButton>
                    )}
                  </TableCell>

                  {/* Actions */}
                  <TableCell align="center">
                    <IconButton
                      onClick={(e) => {
                        setAnchorEl(e.currentTarget);
                        setMenuWithdrawId(w._id);
                      }}
                    >
                      <MoreVertIcon />
                    </IconButton>

                    <Menu
                      anchorEl={anchorEl}
                      open={openMenu && menuWithdrawId === w._id}
                      onClose={() => setAnchorEl(null)}
                    >
                      <MenuItem
                        onClick={() => {
                          updateStatus(w._id, "pending");
                          setAnchorEl(null);
                        }}
                      >
                        <HourglassEmptyIcon sx={{ mr: 1 }} /> Mark Pending
                      </MenuItem>

                      <MenuItem
                        onClick={() => {
                          updateStatus(w._id, "approved");
                          setAnchorEl(null);
                        }}
                      >
                        <CheckCircleIcon sx={{ mr: 1, color: "green" }} /> Approve
                      </MenuItem>

                      <MenuItem
                        onClick={() => {
                          updateStatus(w._id, "rejected");
                          setAnchorEl(null);
                        }}
                      >
                        <CancelIcon sx={{ mr: 1, color: "red" }} /> Reject
                      </MenuItem>

                      <MenuItem
                        sx={{ color: "red" }}
                        onClick={() => {
                          deleteWithdrawal(w._id);
                          setAnchorEl(null);
                        }}
                      >
                        <DeleteIcon sx={{ mr: 1 }} /> Delete
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>

                {/* 🔽 Expand Details Block */}
                {(w.withdrawalMethod === "BANK" ||
                  w.withdrawalMethod === "USDT_BEP20" ||
                  w.withdrawalMethod === "USDT_TRC20") && (
                  <TableRow>
                    <TableCell colSpan={7} sx={{ p: 0 }}>
                      <Collapse in={openRow === index} timeout="auto">
                        <Box sx={{ p: 3,  borderRadius: 1 }}>
                          {/* Bank Details */}
                          {w.withdrawalMethod === "BANK" && (
                            <>
                              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                <strong>🏦 Bank Details</strong>
                              </Typography>

                              <Typography><strong>Account Holder:</strong> {w.bankDetails?.accountHolderName || "-"}</Typography>
                              <Typography><strong>Bank:</strong> {w.bankDetails?.bankName || "-"}</Typography>
                              <Typography><strong>Account Number:</strong> {w.bankDetails?.accountNumber || "-"}</Typography>
                              <Typography><strong>IFSC:</strong> {w.bankDetails?.ifscCode || "-"}</Typography>
                              <Typography><strong>Branch:</strong> {w.bankDetails?.branchName || "-"}</Typography>
                            </>
                          )}

                          {/* USDT Details */}
                          {(w.withdrawalMethod === "USDT_BEP20" ||
                            w.withdrawalMethod === "USDT_TRC20") && (
                            <>
                              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                <strong>💰 Wallet Details</strong>
                              </Typography>
                              <Typography>
                                <strong>Wallet Address / ID:</strong> {w.walletAddress || "-"}
                              </Typography>
                            </>
                          )}

                          {/* Notes */}
                          {w.notes && (
                            <Typography sx={{ mt: 2, fontStyle: "italic" }}>
                              <strong>Notes:</strong> {w.notes}
                            </Typography>
                          )}
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AdminWithdrawalManagement;
