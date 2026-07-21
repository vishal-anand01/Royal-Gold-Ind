import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from "@mui/material";
import axios from "../utils/axiosConfig";
import { Helmet } from "react-helmet-async";

const AdminTransactionPasswordRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState("");

  const fetchRequests = async () => {
    try {
      const res = await axios.get("/admin/pending-transaction-passwords");
      setRequests(res.data.requests || []);
    } catch (err) {
      console.error("Fetch error:", err);
      setMessage("Failed to fetch pending requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (userId, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this request?`)) return;

    setActionLoading(userId);
    try {
      const res = await axios.post("/admin/approve-transaction-password", {
        userId,
        action,
      });
      alert(res.data.message);
      fetchRequests(); // Refresh list
    } catch (err) {
      console.error("Action error:", err);
      alert(err.response?.data?.message || "Action failed");
    } finally {
      setActionLoading(null);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return (
    <div className="container my-5">
      <Helmet>
        <title>Pending Transaction Password Requests | Admin</title>
      </Helmet>

      <Typography variant="h5" gutterBottom>
        🧾 Pending Transaction Password Requests
      </Typography>

      {message && <Alert severity="error">{message}</Alert>}

      {loading ? (
        <div className="text-center my-5">
          <CircularProgress />
        </div>
      ) : requests.length === 0 ? (
        <Alert severity="info">No pending requests found.</Alert>
      ) : (
        <Card>
          <CardContent>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>User ID</strong></TableCell>
                    <TableCell><strong>Name</strong></TableCell>
                    <TableCell><strong>Email / Username</strong></TableCell>
                    <TableCell><strong>Country</strong></TableCell>
                    <TableCell><strong>Submitted On</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {requests.map((req) => (
                    <TableRow key={req._id}>
                      <TableCell>{req.userId}</TableCell>
                      <TableCell>{req.fullName}</TableCell>
                      <TableCell>{req.username}</TableCell>
                      <TableCell>{req.country}</TableCell>
                      <TableCell>{new Date(req.createdAt).toLocaleString()}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          disabled={actionLoading === req._id}
                          onClick={() => handleAction(req._id, "approve")}
                          sx={{ mr: 1 }}
                        >
                          {actionLoading === req._id ? <CircularProgress size={20} /> : "Approve"}
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          disabled={actionLoading === req._id}
                          onClick={() => handleAction(req._id, "reject")}
                        >
                          {actionLoading === req._id ? <CircularProgress size={20} /> : "Reject"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminTransactionPasswordRequests;
