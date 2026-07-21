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
  Chip,
  CircularProgress,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const DeletedUserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  // ---------------- FETCH DELETED USER ----------------
  const fetchDeletedUser = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(`/admin/deleted-users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load deleted user details.");
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchDeletedUser();
  }, [id]);

  // ---------------- EXPORT TO PDF ----------------
  const handleExportPDF = () => {
    try {
      setExporting(true);
      const doc = new jsPDF("p", "pt", "a4");
      doc.setFontSize(16);
      doc.text("Deleted User Profile", 40, 40);

      doc.setFontSize(12);
      doc.text(`User ID: ${user.userId}`, 40, 65);
      doc.text(`Full Name: ${user.fullName}`, 40, 80);
      doc.text(`Email: ${user.username}`, 40, 95);
      doc.text(`Country: ${user.country}`, 40, 110);
      doc.text(`Deleted At: ${new Date(user.deletedAt).toLocaleString()}`, 40, 125);

      // ✅ Summary
      doc.text("Summary Snapshot", 40, 155);
      const summaryRows = Object.entries(user.summary || {}).map(([k, v]) => [k, v]);
      autoTable(doc, { startY: 165, head: [["Type", "Value"]], body: summaryRows });

      // ✅ Wallets
      doc.text("Wallet Snapshot", 40, doc.lastAutoTable.finalY + 25);
      const walletRows = Object.entries(user.wallets || {}).map(([k, v]) => [k, v]);
      autoTable(doc, { startY: doc.lastAutoTable.finalY + 35, head: [["Wallet", "Amount"]], body: walletRows });

      // ✅ Transfers
      doc.text("Transfers (Archived)", 40, doc.lastAutoTable.finalY + 50);
      const transfers = user.relatedData?.transfers || [];
      const transferRows = transfers.map((t) => [
        t.fromUserName || t.fromUser || "Deleted",
        t.toUserName || t.toUser || "Deleted",
        `$ ${t.amount}`,
        t.status,
        new Date(t.createdAt).toLocaleString(),
      ]);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 60,
        head: [["From", "To", "Amount", "Status", "Date"]],
        body: transferRows.length ? transferRows : [["No transfer data", "", "", "", ""]],
      });

      doc.save(`deleted-user-${user.userId}.pdf`);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  if (loading)
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );

  if (!user)
    return (
      <Typography sx={{ p: 4 }} color="error">
        Deleted user not found.
      </Typography>
    );

  const summary = user.summary || {};
  const wallets = user.wallets || {};
  const transfers = user.relatedData?.transfers || [];

  return (
    <Box p={3}>
      <Helmet>
        <title>{user.fullName} - Deleted Profile | ROYAL GOLDIND</title>
      </Helmet>

      <Typography variant="h5" fontWeight="bold" mb={2}>
        🗑️ Deleted User Profile - {user.fullName}
      </Typography>

      {/* -------- USER INFO CARD -------- */}
      <Card sx={{ mb: 4, boxShadow: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3} textAlign="center">
              <Avatar
                src={
                  typeof user.profileImage === "string" &&
                    !user.profileImage.startsWith("http")
                    ? `${window.location.origin}/uploads/${user.profileImage}`
                    : user.profileImage || "/uploads/default-avatar.png"
                }
                alt="profile"
                sx={{ width: 120, height: 120, mb: 2, mx: "auto" }}
              />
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
                <strong>Country:</strong> {user.country}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Referral ID:</strong> {user.referralId || "-"}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Deleted At:</strong>{" "}
                {new Date(user.deletedAt).toLocaleString()}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Deleted By:</strong> {user.deletedBy || "Admin"}
              </Typography>
            </Grid>
            <Grid item xs={12} md={3} textAlign="right">
              <Button
                variant="contained"
                color="error"
                startIcon={<PictureAsPdfIcon />}
                onClick={handleExportPDF}
                disabled={exporting}
              >
                {exporting ? "Exporting..." : "Export PDF"}
              </Button>
              <Button
                variant="outlined"
                sx={{ ml: 2 }}
                onClick={() => navigate(-1)}
              >
                Back
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* -------- SUMMARY -------- */}
      <div
        className="card shadow mt-5 mb-4"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h6 className="mb-0">Summary</h6>
        </div>
        <div className="card-body">
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <div className="card shadow text-center bg-success text-white">
                <div className="card-body">
                  <h6>Available Balance</h6>
                  <h4>$ {summary.totalIncome}</h4>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card shadow text-center bg-danger text-white">
                <div className="card-body">
                  <h6>Total Withdrawals</h6>
                  <h4>$ {summary.totalWithdrawal}</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3">
            {Object.entries(summary)
              .filter(([key]) => !["totalIncome", "totalWithdrawal"].includes(key))
              .map(([key, value], idx) => (
                <div className="col-12 col-sm-6 col-md-3" key={idx}>
                  <div
                    className="card text-white text-center shadow"
                    style={{
                      backgroundColor: `hsl(${(idx * 40) % 360}, 70%, 50%)`,
                    }}
                  >
                    <div className="card-body py-2">
                      <h6 className="card-title">
                        {key.replace(/([A-Z])/g, " $1")}
                      </h6>
                      <h5 className="card-text">$ {value}</h5>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* -------- WALLETS -------- */}
      <div
        className="card shadow mb-4"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <div className="card-header bg-warning text-dark">
          <h6 className="mb-0">Wallets</h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            {Object.entries(wallets).map(([key, value], idx) => (
              <div className="col-12 col-sm-6 col-md-3" key={idx}>
                <div
                  className="card text-center shadow"
                  style={{ backgroundColor: `hsl(${(idx * 50) % 360}, 80%, 60%)` }}
                >
                  <div className="card-body py-2 text-white">
                    <h6 className="card-title">{key.replace(/([A-Z])/g, " $1")}</h6>
                    <h5 className="card-text">$ {value}</h5>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* -------- TRANSFER HISTORY -------- */}
      <Typography variant="h6" gutterBottom className="mt-5">
        💸 Transfers (Archived)
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>From</TableCell>
              <TableCell>To</TableCell>
              <TableCell>Amount ($)</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transfers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No transfer records found
                </TableCell>
              </TableRow>
            ) : (
              transfers.map((t, i) => (
                <TableRow key={i}>
                  <TableCell>{t.fromUserName || t.fromUser || "Deleted"}</TableCell>
                  <TableCell>{t.toUserName || t.toUser || "Deleted"}</TableCell>
                  <TableCell>$ {t.amount}</TableCell>
                  <TableCell>
                    <Chip
                      label={t.status}
                      color={
                        t.status === "approved"
                          ? "success"
                          : t.status === "rejected"
                            ? "error"
                            : "warning"
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{new Date(t.createdAt).toLocaleString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default DeletedUserProfile;
