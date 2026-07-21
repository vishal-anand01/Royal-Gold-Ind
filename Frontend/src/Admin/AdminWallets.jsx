// src/Admin/AdminWallets.jsx
import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Paper,
  Chip,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import { MoreVert as MoreVertIcon } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";

const AdminWallets = () => {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const theme = useTheme();

  // Fetch all wallets
  const fetchWallets = async () => {
    try {
      const res = await axios.get("/admin/wallets");
      setWallets(res.data.wallets || []);
    } catch (error) {
      console.error("Error fetching admin wallets:", error);
      alert(error.response?.data?.message || "Failed to load wallets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, []);

  // Handle approve, reject, delete
  const handleAction = async (id, action) => {
    setAnchorEl(null);

    if (action === "delete") {
      if (!window.confirm("Are you sure you want to delete this wallet?")) return;
      try {
        await axios.delete(`/admin/wallet/${id}`);
        setWallets(wallets.filter((w) => w._id !== id));
      } catch (error) {
        console.error("Error deleting wallet:", error);
        alert(error.response?.data?.message || "Failed to delete wallet");
      }
    } else {
      try {
        const res = await axios.put(`/admin/wallet/${id}/status`, {
          status: action,
        });
        setWallets(
          wallets.map((w) =>
            w._id === id ? { ...w, status: res.data.wallet.status } : w
          )
        );
      } catch (error) {
        console.error("Error updating wallet status:", error);
        alert(error.response?.data?.message || "Failed to update status");
      }
    }
  };

  // Chip color based on status
  const getStatusChip = (status) => {
    switch (status) {
      case "approved":
        return <Chip label="Approved" color="success" />;
      case "rejected":
        return <Chip label="Rejected" color="error" />;
      default:
        return <Chip label="Pending" color="warning" />;
    }
  };

  // Menu open/close
  const handleMenuOpen = (event, wallet) => {
    setAnchorEl(event.currentTarget);
    setSelectedWallet(wallet);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedWallet(null);
  };

  return (
    <Box p={3}>
      <Helmet><title>All Wallets | ROYAL GOLDIND</title></Helmet>
      <Typography variant="h5" fontWeight="bold" color="primary" align="center" gutterBottom>
        Admin Dashboard - Wallet Management
      </Typography>

      <Card
        elevation={6}
        sx={{
          borderRadius: 4,
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <CardContent>
          <Typography variant="h6" gutterBottom color="text.secondary">
            User Wallets Overview
          </Typography>

          {loading ? (
            <Box display="flex" justifyContent="center" py={5} >
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer
              component={Paper}
              sx={{ maxHeight: "70vh", borderRadius: 3 }}
            >
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Wallet Type</TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>Created At</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {wallets.length > 0 ? (
                    wallets.map((w, index) => (
                      <TableRow key={w._id} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{w.user?.fullName || "N/A"}</TableCell>
                        <TableCell>{w.user?.username || "N/A"}</TableCell>
                        <TableCell>{w.walletType}</TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {w.address}
                        </TableCell>
                        <TableCell>
                          {new Date(w.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>{getStatusChip(w.status)}</TableCell>
                        <TableCell align="center">
                          <IconButton
                            color="primary"
                            onClick={(e) => handleMenuOpen(e, w)}
                          >
                            <MoreVertIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Typography color="text.secondary">
                          No wallets found.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem
          onClick={() => handleAction(selectedWallet?._id, "approved")}
          sx={{ color: "success.main", fontWeight: selectedWallet?.status === "approved" ? "bold" : "normal" }}
        >
          Approve
        </MenuItem>
        <MenuItem
          onClick={() => handleAction(selectedWallet?._id, "rejected")}
          sx={{ color: "error.main", fontWeight: selectedWallet?.status === "rejected" ? "bold" : "normal" }}
        >
          Reject
        </MenuItem>
        <MenuItem
          onClick={() => handleAction(selectedWallet?._id, "delete")}
          sx={{ color: "text.primary" }}
        >
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default AdminWallets;
