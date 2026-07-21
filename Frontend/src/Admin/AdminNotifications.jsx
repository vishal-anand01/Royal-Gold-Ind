import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  Chip,
  Modal,
  Paper,
  Button,
  Stack,
  IconButton,
} from "@mui/material";
import { useNotifications } from "../context/NotificationContext";
import { useTheme } from "@mui/material/styles";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn"; // Money / Dollar
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import DiamondIcon from "@mui/icons-material/Diamond"; // Gold
import SyncAltIcon from "@mui/icons-material/SyncAlt"; // Transfer
import CloseIcon from "@mui/icons-material/Close";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useNavigate } from "react-router-dom";

const AdminNotifications = () => {
  const { notifications = [], markRead, markAllRead } = useNotifications();
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const handleSelect = async (n) => {
    setSelected(n);
    if (!n.isRead && typeof markRead === "function") {
      try {
        await markRead(n._id);
      } catch (err) {
        // optionally handle error (silent for now)
        console.error("markRead failed", err);
      }
    }
  };

  const closeModal = () => setSelected(null);

  const renderIcon = (n, size = 22) => {
    if (n?.type === "signup") {
      return <AccountCircleIcon sx={{ color: "#1976d2", fontSize: size }} />;
    }

    // Identify gold withdrawal: either meta.goldQty OR meta.isGold = true
    const isGoldWithdrawal = !!(
      n?.type === "withdraw" &&
      (n.meta?.goldQty || n.meta?.isGold)
    );
    if (n?.type === "withdraw") {
      return isGoldWithdrawal ? (
        <DiamondIcon sx={{ color: "#C9A21B", fontSize: size }} />
      ) : (
        <MonetizationOnIcon sx={{ color: "#2E7D32", fontSize: size }} />
      );
    }
    if (n?.type === "transfer") {
      return <SyncAltIcon sx={{ color: "#1976d2", fontSize: size }} />;
    }

    // default / info icon
    return (
      <AccountCircleIcon sx={{ color: "text.secondary", fontSize: size }} />
    );
  };

  const formatDate = (d) => {
    try {
      return new Date(d).toLocaleString("en-IN");
    } catch {
      return d;
    }
  };

  const getAmountDisplay = (meta) => {
    if (!meta) return "-";
    // If goldQty exists, show gold amount in grams (or unit) with approximate currency if provided
    if (meta.goldQty) {
      // try to show unit if provided, else 'g'
      const unit = meta.goldUnit || "g";
      // show gold quantity and optionally rupee value if meta.amount exists
      return `${meta.goldQty} ${unit}${
        meta.amount ? ` • $${meta.amount}` : ""
      }`;
    }
    // else numeric money withdrawal
    if (meta.amount != null) {
      // We'll assume INR currency if provided or fallback to generic money icon
      return `$${meta.amount}`;
    }
    return "-";
  };

  // ------- Paste inside component scope (before return) -------
  const parseAmountFromMessage = (msg) => {
    if (!msg) return null;
    // try $ followed by number with optional commas and decimals
    const rupeeMatch = msg.match(/$\s*([\d,]+(?:\.\d+)?)/);
    if (rupeeMatch) return Number(rupeeMatch[1].replace(/,/g, ""));
    // try currency code USD/INR then number
    const genericMatch = msg.match(
      /([0-9]{1,3}(?:,[0-9]{3})*(?:\.\d+)?|[0-9]+(?:\.\d+)?)/
    );
    if (genericMatch) return Number(genericMatch[1].replace(/,/g, ""));
    return null;
  };

  const formatINR = (num) => {
    if (num == null || Number.isNaN(Number(num))) return num;
    return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(
      Number(num)
    );
  };

  const getWithdrawAmountDisplay = (meta = {}, message = "") => {
    // prefer explicit numeric amount fields
    if (meta.amount !== undefined && meta.amount !== null) {
      return `$${formatINR(meta.amount)}`;
    }
    if (meta.value !== undefined && meta.value !== null) {
      return `$${formatINR(meta.value)}`;
    }
    // try parse from message text
    const parsed = parseAmountFromMessage(message);
    if (parsed !== null) return `$${formatINR(parsed)}`;
    // fallback: if gold quantity exists, show that
    if (meta.goldQty) {
      return `${meta.goldQty} ${meta.goldUnit || "g"}`;
    }
    return null; // not available
  };

  const extractMethodFromMessage = (msg = "") => {
    if (!msg) return null;
    const m = msg.match(
      /\b(USDT[_-]?TRC20|USDT|TRC20|BANK|GOLD|NEFT|IMPS|RTGS|UPI)\b/i
    );
    if (m) return m[1].toUpperCase().replace(/[_-]/g, "_");
    return null;
  };

  const inferStatusFrom = (meta = {}, title = "", message = "") => {
    if (meta.status) return meta.status;
    const combined = `${title} ${message}`.toLowerCase();
    if (/approved|success|completed/.test(combined)) return "approved";
    if (/pending|requested|request/.test(combined)) return "pending";
    if (/rejected|declined|failed|cancelled|canceled/.test(combined))
      return "rejected";
    return "pending";
  };

  useEffect(() => {
    if (selected) {
      const updated = notifications.find(
        (n) => String(n._id) === String(selected._id)
      );

      if (updated) {
        setSelected(updated);
      }
    }
  }, [notifications]);

  return (
    <Box p={3}>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight={600} component="div">
          Notifications Center
        </Typography>

        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="body2" color="text.secondary">
            {notifications.length} total
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => typeof markAllRead === "function" && markAllRead()}
            sx={{ textTransform: "none" }}
          >
            Mark all read
          </Button>
        </Box>
      </Box>

      {/* Notification List */}
      {notifications.length === 0 ? (
        <Typography component="div">No notifications yet.</Typography>
      ) : (
        <List>
          {notifications.map((n) => (
            <React.Fragment key={n._id}>
              <ListItemButton
                onClick={() => handleSelect(n)}
                sx={{
                  bgcolor: n.isRead ? "inherit" : "rgba(25,118,210,0.06)",
                  mb: 1,
                  borderRadius: 1,
                  alignItems: "flex-start",
                  py: 1.25,
                }}
              >
                {/* Left: icon */}
                <Stack
                  direction="row"
                  spacing={2}
                  alignItems="flex-start"
                  width="100%"
                >
                  <Box
                    sx={{ display: "flex", alignItems: "center", pt: "4px" }}
                  >
                    {renderIcon(n, 26)}
                  </Box>

                  {/* Middle: title + message */}
                  <ListItemText
                    primary={
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                        component="div"
                      >
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          component="div"
                          sx={{ wordBreak: "break-word" }}
                        >
                          {n.title}
                        </Typography>

                        <Chip
                          label={n.type?.toUpperCase() || "INFO"}
                          color={
                            n.type === "withdraw"
                              ? "warning"
                              : n.type === "transfer"
                              ? "success"
                              : n.type === "signup"
                              ? "info"
                              : "primary"
                          }
                          size="small"
                          variant="outlined"
                        />
                      </Stack>
                    }
                    secondary={
                      <Box mt={0.5}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ whiteSpace: "pre-wrap" }}
                        >
                          {n.message ||
                            `${n.userId?.fullName || "Unknown User"} (${
                              n.userId?.email || "N/A"
                            }) performed an action`}
                        </Typography>

                        <Stack
                          direction="row"
                          spacing={2}
                          mt={0.6}
                          alignItems="center"
                        >
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(n.createdAt)}
                          </Typography>

                          {/* quick summary: amount/transfer if present */}
                          {n.meta && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              • {getAmountDisplay(n.meta)}
                            </Typography>
                          )}
                        </Stack>
                      </Box>
                    }
                  />
                </Stack>
              </ListItemButton>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      )}

      {/* Modal: Full Notification Details */}
      <Modal open={!!selected} onClose={closeModal}>
        <Paper
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "95%", sm: 600, md: 720 },
            maxHeight: "90vh",
            overflowY: "auto",
            p: 3,
            borderRadius: 3,
            boxShadow: 12,
            outline: "none",
            background: theme.palette.mode === "dark" ? "#1e1e1e" : "#fff",
            color: theme.palette.text.primary,
          }}
        >
          {selected && (
            <>
              {/* Header Section */}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                mb={2}
              >
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Box
                    sx={{
                      p: 1.2,
                      borderRadius: "12px",
                      background:
                        selected.type === "withdraw"
                          ? "#FFF3CD"
                          : selected.type === "transfer"
                          ? "#D1F2EB"
                          : "#E7E7E7",
                      color:
                        selected.type === "withdraw"
                          ? "#B8860B"
                          : selected.type === "transfer"
                          ? "#0E6655"
                          : "#555",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {renderIcon(selected, 32)}
                  </Box>

                  <Stack>
                    <Typography variant="h6" fontWeight="bold">
                      {selected.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(selected.createdAt)}
                    </Typography>
                  </Stack>
                </Stack>

                <IconButton onClick={closeModal}>
                  <CloseIcon />
                </IconButton>
              </Stack>

              <Divider sx={{ mb: 2 }} />

              {/* Message */}
              <Typography
                variant="body1"
                sx={{
                  mb: 2,
                  fontSize: "15px",
                  lineHeight: "1.6",
                  color: theme.palette.text.primary,
                }}
              >
                {selected.message ||
                  `${selected.userId?.fullName || "User"} (${
                    selected.userId?.email
                  }) performed an action.`}
              </Typography>

              {/* User Details */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: "1px solid #e5e5e5",
                  mb: 2,
                  backgroundColor: theme.palette.background.paper,
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ color: "#1976d2", mb: 1, fontWeight: 600 }}
                >
                  👤 User Details
                </Typography>

                <Typography variant="body2">
                  <strong>Name:</strong> {selected.userId?.fullName || "N/A"}
                </Typography>

                <Typography variant="body2">
                  <strong>Email:</strong> {selected.userId?.username || "N/A"}
                </Typography>

                <Typography variant="body2">
                  <strong>Phone:</strong>{" "}
                  {selected.userId?.contactNumber || "N/A"}
                </Typography>

                <Typography variant="body2">
                  <strong>Country:</strong> {selected.userId?.country || "N/A"}
                </Typography>
              </Box>

              {/* Extra Details */}
              {selected.meta && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: "1px solid #e5e5e5",
                    mb: 2,
                    backgroundColor: theme.palette.background.paper,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ color: "#6C3483", mb: 1, fontWeight: 600 }}
                  >
                    📄 Extra Details
                  </Typography>

                  {/* Withdraw */}
                  {selected.type === "withdraw" && (
                    <Box sx={{ lineHeight: 1.8 }}>
                      {/* compute displays */}
                      {(() => {
                        const amountDisplay = getWithdrawAmountDisplay(
                          selected.meta,
                          selected.message
                        );
                        const methodDisplay =
                          (selected.meta &&
                            (selected.meta.method ||
                              selected.meta.paymentMethod)) ||
                          extractMethodFromMessage(selected.message) ||
                          "-";
                        const statusVal = inferStatusFrom(
                          selected.meta,
                          selected.title || "",
                          selected.message || ""
                        );
                        return (
                          <>
                            <Typography variant="body2">
                              <strong>Amount:</strong>{" "}
                              {amountDisplay ? amountDisplay : "Not provided"}
                            </Typography>

                            {/* If gold qty present, show clearly */}
                            {selected.meta?.goldQty && (
                              <Typography variant="body2">
                                <strong>Gold Quantity:</strong>{" "}
                                {selected.meta.goldQty}{" "}
                                {selected.meta.goldUnit || "g"}
                              </Typography>
                            )}

                            <Typography variant="body2">
                              <strong>Method:</strong> {methodDisplay}
                            </Typography>

                            <Typography variant="body2">
                              <strong>Status:</strong>{" "}
                              <span
                                style={{
                                  color:
                                    statusVal === "approved"
                                      ? "green"
                                      : statusVal === "pending"
                                      ? "#e6b800"
                                      : "red",
                                  fontWeight: 600,
                                }}
                              >
                                {statusVal.toUpperCase()}
                              </span>
                            </Typography>

                            {/* Notes */}
                            {selected.meta?.notes && (
                              <Typography variant="body2">
                                <strong>Notes:</strong> {selected.meta.notes}
                              </Typography>
                            )}

                            {/* Bank Details */}
                            {methodDisplay === "BANK" &&
                              selected.meta?.bankDetails && (
                                <Box
                                  sx={{
                                    backgroundColor:
                                      theme.palette.background.paper,
                                    border: "1px solid #F7D794",
                                    p: 2,
                                    mt: 1,
                                    borderRadius: 1,
                                  }}
                                >
                                  <Typography
                                    variant="subtitle2"
                                    sx={{
                                      color: "#B8860B",
                                      fontWeight: 600,
                                      mb: 1,
                                    }}
                                  >
                                    🏦 Bank Details
                                  </Typography>

                                  <Typography variant="body2">
                                    <strong>Account Holder:</strong>{" "}
                                    {selected.meta.bankDetails
                                      .accountHolderName || "N/A"}
                                  </Typography>

                                  <Typography variant="body2">
                                    <strong>Bank:</strong>{" "}
                                    {selected.meta.bankDetails.bankName ||
                                      "N/A"}
                                  </Typography>

                                  <Typography variant="body2">
                                    <strong>Account No:</strong>{" "}
                                    {selected.meta.bankDetails.accountNumber ||
                                      "N/A"}
                                  </Typography>

                                  <Typography variant="body2">
                                    <strong>IFSC:</strong>{" "}
                                    {selected.meta.bankDetails.ifscCode ||
                                      "N/A"}
                                  </Typography>

                                  {selected.meta.bankDetails.branchName && (
                                    <Typography variant="body2">
                                      <strong>Branch:</strong>{" "}
                                      {selected.meta.bankDetails.branchName}
                                    </Typography>
                                  )}
                                </Box>
                              )}
                          </>
                        );
                      })()}
                    </Box>
                  )}

                  {/* Transfer */}
                  {selected.type === "transfer" && (
                    <Box sx={{ lineHeight: 1.8 }}>
                      <Typography variant="body2">
                        <strong>Transfer ID:</strong>{" "}
                        {selected.meta.transferId || "N/A"}
                      </Typography>

                      <Typography variant="body2">
                        <strong>From:</strong> {selected.meta.from?.name} (
                        {selected.meta.from?.email})
                      </Typography>

                      <Typography variant="body2">
                        <strong>To:</strong> {selected.meta.to?.name} (
                        {selected.meta.to?.email})
                      </Typography>

                      <Typography variant="body2">
                        <strong>Amount:</strong> ${selected.meta.amount}
                      </Typography>

                      <Typography variant="body2">
                        <strong>Status:</strong>{" "}
                        <span
                          style={{
                            color:
                              selected.meta.status === "approved"
                                ? "green"
                                : selected.meta.status === "pending"
                                ? "#d4a106"
                                : "red",
                            fontWeight: 700,
                          }}
                        >
                          {selected.meta.status?.toUpperCase()}
                        </span>
                      </Typography>
                    </Box>
                  )}
                  {/* Signup */}
                  {/* Signup */}
                  {selected.type === "signup" && (
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: "1px solid #e1e4e8",
                        backgroundColor: theme.palette.background.paper,
                        lineHeight: 1.9,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 700, mb: 1, color: "#1976d2" }}
                      >
                        🎉 New User Registration Details
                      </Typography>

                      {/* Main Display */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2">
                          <strong>Full Name:</strong>{" "}
                          {selected.userId?.fullName ||
                            selected.meta?.fullName ||
                            "N/A"}
                        </Typography>

                        <Typography variant="body2">
                          <strong>Email:</strong>{" "}
                          {selected.userId?.username ||
                            selected.meta?.email ||
                            "N/A"}
                        </Typography>

                        <Typography variant="body2">
                          <strong>Phone:</strong>{" "}
                          {selected.userId?.contactNumber ||
                            selected.meta?.contactNumber ||
                            "N/A"}
                        </Typography>

                        <Typography variant="body2">
                          <strong>Country:</strong>{" "}
                          {selected.userId?.country ||
                            selected.meta?.country ||
                            "N/A"}
                        </Typography>

                        <Typography variant="body2">
                          <strong>Referral ID:</strong>{" "}
                          {selected.userId?.referralId ||
                            selected.meta?.referralId ||
                            "N/A"}
                        </Typography>

                        <Typography variant="body2">
                          <strong>Role:</strong>{" "}
                          {(
                            selected.userId?.role ||
                            selected.meta?.role ||
                            "user"
                          )
                            .toString()
                            .toUpperCase()}
                        </Typography>

                        {/* ⬅️ User ID (Replace MongoID) */}
                        <Typography variant="body2">
                          <strong>User ID:</strong>{" "}
                          {selected.userId?.userId || "N/A"}
                        </Typography>
                      </Box>

                      {/* View Profile CTA */}
                      {selected.meta?.userId && (
                        <Button
                          size="small"
                          variant="outlined"
                          sx={{ mt: 1 }}
                          onClick={() =>
                            navigate(`/admin/users/${selected.meta.userId}`)
                          }
                        >
                          View Profile
                        </Button>
                      )}
                    </Box>
                  )}
                </Box>
              )}

              {/* Footer */}
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mt={2}
              >
                <Typography variant="caption" color="text.secondary">
                  User ID:{" "}
                  {selected.userId?.userId ||
                    selected.meta?.userUniqueId ||
                    "N/A"}
                </Typography>

                <Button
                  variant="contained"
                  onClick={closeModal}
                  sx={{
                    background: "linear-gradient(90deg, #1976D2, #42A5F5)",
                    px: 3,
                  }}
                >
                  Close
                </Button>
              </Box>
            </>
          )}
        </Paper>
      </Modal>
    </Box>
  );
};

export default AdminNotifications;
