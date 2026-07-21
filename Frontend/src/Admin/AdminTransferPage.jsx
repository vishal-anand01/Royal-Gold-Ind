import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Divider,
  Paper,
  CircularProgress,
} from "@mui/material";
import axios from "../utils/axiosConfig";

export default function AdminTransferPage() {
  const [pending, setPending] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch transfers
  const fetchTransfers = async () => {
    try {
      setLoading(true);
      const [pendingRes, historyRes] = await Promise.all([
        axios.get("/transfer/pending"),
        axios.get("/transfer/all"),
      ]);
      setPending(Array.isArray(pendingRes.data) ? pendingRes.data : []);
      setHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
    } catch (err) {
      console.error("Fetch transfers error:", err);
      alert("Error fetching transfers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, []);

  // ✅ Approve Transfer
  const handleApprove = async (id) => {
    if (!window.confirm("Approve this transfer?")) return;
    try {
      setLoading(true);
      const res = await axios.post(`/transfer/${id}/approve`);
      alert(res.data?.message || "Transfer approved");
      await fetchTransfers();
    } catch (err) {
      console.error("Approve error:", err);
      alert(err.response?.data?.message || "Error approving transfer");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Reject Transfer
  const handleReject = async (id) => {
    if (!window.confirm("Reject this transfer?")) return;
    try {
      setLoading(true);
      const res = await axios.post(`/transfer/${id}/reject`);
      alert(res.data?.message || "Transfer rejected");
      await fetchTransfers();
    } catch (err) {
      console.error("Reject error:", err);
      alert(err.response?.data?.message || "Error rejecting transfer");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Status chip renderer
  const renderStatusChip = (status) => {
    switch (status) {
      case "approved":
        return <Chip label="✅ Approved" color="success" />;
      case "rejected":
        return <Chip label="❌ Rejected" color="error" />;
      default:
        return <Chip label="⏳ Pending" color="warning" />;
    }
  };

  return (
    <Box p={{ xs: 2, sm: 4 }}>
      {/* ---------- Pending Transfers ---------- */}
      <Card sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: 6 }}>
        <Typography variant="h6" gutterBottom color="secondary">
          📌 Pending Transfers (Admin)
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", my: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Paper sx={{ width: "100%", overflow: "hidden" }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell><b>From</b></TableCell>
                  <TableCell><b>To</b></TableCell>
                  <TableCell><b>Amount ($)</b></TableCell>
                  <TableCell><b>Status</b></TableCell>
                  <TableCell><b>Actions</b></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pending.length > 0 ? (
                  pending.map((t) => (
                    <TableRow key={t._id} hover>
                      <TableCell>{t.fromUser?.username || "N/A"}</TableCell>
                      <TableCell>{t.toUser?.username || "N/A"}</TableCell>
                      <TableCell>$ {t.amount}</TableCell>
                      <TableCell>{renderStatusChip(t.status)}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          sx={{ mr: 1 }}
                          onClick={() => handleApprove(t._id)}
                          disabled={loading}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="contained"
                          color="error"
                          size="small"
                          onClick={() => handleReject(t._id)}
                          disabled={loading}
                        >
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography color="text.secondary">
                        No pending transfers
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        )}
      </Card>

      {/* ---------- Transfer History ---------- */}
      <Card sx={{ p: 3, borderRadius: 3, boxShadow: 6 }}>
        <Typography variant="h6" gutterBottom color="primary">
          📜 Transfer History
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", my: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Paper sx={{ width: "100%", overflow: "hidden" }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell><b>From</b></TableCell>
                  <TableCell><b>To</b></TableCell>
                  <TableCell><b>Amount ($)</b></TableCell>
                  <TableCell><b>Status</b></TableCell>
                  <TableCell><b>Date</b></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.length > 0 ? (
                  history.map((t) => (
                    <TableRow key={t._id} hover>
                      <TableCell>{t.fromUserName || t.fromUser || "Deleted"}</TableCell>
                      <TableCell>{t.toUserName || t.toUser || "Deleted"}</TableCell>
                      <TableCell>$ {t.amount}</TableCell>
                      <TableCell>{renderStatusChip(t.status)}</TableCell>
                      <TableCell>
                        {new Date(t.createdAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography color="text.secondary">
                        No transfer history
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        )}
      </Card>
    </Box>
  );
}
