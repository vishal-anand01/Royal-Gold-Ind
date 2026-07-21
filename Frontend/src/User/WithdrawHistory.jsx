import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { useTheme } from "@mui/material/styles";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Collapse,
  IconButton,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";

const WithdrawHistory = () => {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [openRow, setOpenRow] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    fetchWithdrawHistory();
  }, []);

  const fetchWithdrawHistory = async () => {
    try {
      const res = await axios.get("/user/withdraw/history");
      setWithdrawals(res.data || []);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to load withdrawal history");
    } finally {
      setLoading(false);
    }
  };

  const getAmountDisplay = (w) => {
    if (w.amountType === "GOLD" || w.withdrawalMethod === "GOLD_WALLET") {
      return `🪙 ${w.amount.toFixed(3)} g`;
    }
    return `$ ${Number(w.amount).toLocaleString()}`;
  };

  const getMethodLabel = (m) => {
    return {
      BANK: "🏦 Bank Transfer",
      USDT_BEP20: "💰 USDT (BEP20)",
      USDT_TRC20: "💵 USDT (TRC20)",
      GOLD_WALLET: "🏅 Gold Wallet Balance",
    }[m] || "-";
  };

  return (
    <>
      <Helmet>
        <title>Withdraw History | ROYAL GOLDIND</title>
      </Helmet>

      <Box
        sx={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          borderRadius: 2,
          p: 2,
          boxShadow: 2,
        }}
      >
        <Typography
          variant="h6"
          align="center"
          sx={{
            fontWeight: "bold",
            mb: 2,
            backgroundColor: theme.palette.primary.main,
            color: "#fff",
            py: 1,
            borderRadius: 1,
          }}
        >
          Withdrawal History
        </Typography>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : message ? (
          <Alert severity="error" sx={{ textAlign: "center" }}>
            {message}
          </Alert>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: theme.palette.action.hover }}>
                  <TableCell align="center">Amount</TableCell>
                  <TableCell align="center">Withdrawal Method</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Requested At</TableCell>
                  <TableCell align="center">Details</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {withdrawals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                      No withdrawals found
                    </TableCell>
                  </TableRow>
                ) : (
                  withdrawals.map((w, index) => (
                    <React.Fragment key={w._id}>
                      <TableRow hover>
                        {/* ⭐ Amount */}
                        <TableCell align="center" sx={{ fontWeight: "bold" }}>
                          {getAmountDisplay(w)}
                        </TableCell>

                        {/* ⭐ Method */}
                        <TableCell align="center">{getMethodLabel(w.withdrawalMethod)}</TableCell>

                        {/* ⭐ Status */}
                        <TableCell align="center">
                          {w.status === "pending" && (
                            <Chip label="⏳ Pending" color="warning" />
                          )}
                          {w.status === "approved" && (
                            <Chip label="✅ Approved" color="success" />
                          )}
                          {w.status === "rejected" && (
                            <Chip label="❌ Rejected" color="error" />
                          )}
                        </TableCell>

                        {/* ⭐ Date */}
                        <TableCell align="center">
                          {new Date(w.createdAt).toLocaleString("en-IN")}
                        </TableCell>

                        {/* ⭐ Details Button */}
                        <TableCell align="center">
                          {(w.withdrawalMethod === "BANK" ||
                            w.withdrawalMethod === "USDT_BEP20" ||
                            w.withdrawalMethod === "USDT_TRC20") ? (
                            <IconButton
                              onClick={() =>
                                setOpenRow(openRow === index ? null : index)
                              }
                            >
                              {openRow === index ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                            </IconButton>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                      </TableRow>

                      {/* ⭐ Expanded Details */}
                      {(w.withdrawalMethod === "BANK" ||
                        w.withdrawalMethod === "USDT_BEP20" ||
                        w.withdrawalMethod === "USDT_TRC20") && (
                        <TableRow>
                          <TableCell colSpan={5} sx={{ p: 0 }}>
                            <Collapse in={openRow === index} timeout="auto" unmountOnExit>
                              <Box sx={{ p: 2, backgroundColor: theme.palette.action.hover }}>
                                {/* BANK DETAILS */}
                                {w.withdrawalMethod === "BANK" && (
                                  <>
                                    <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                      <strong>🏦 Bank Details:</strong>
                                    </Typography>
                                    <Typography><strong>Account Holder:</strong> {w.bankDetails?.accountHolderName || "-"}</Typography>
                                    <Typography><strong>Bank Name:</strong> {w.bankDetails?.bankName || "-"}</Typography>
                                    <Typography><strong>Account Number:</strong> {w.bankDetails?.accountNumber || "-"}</Typography>
                                    <Typography><strong>IFSC Code:</strong> {w.bankDetails?.ifscCode || "-"}</Typography>
                                    <Typography><strong>Branch:</strong> {w.bankDetails?.branchName || "-"}</Typography>
                                  </>
                                )}

                                {/* USDT DETAILS */}
                                {(w.withdrawalMethod === "USDT_BEP20" ||
                                  w.withdrawalMethod === "USDT_TRC20") && (
                                  <>
                                    <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                      <strong>💰 Wallet Details:</strong>
                                    </Typography>
                                    <Typography>
                                      <strong>Wallet Address / ID:</strong>{" "}
                                      {w.walletAddress || "-"}
                                    </Typography>
                                  </>
                                )}

                                {w.notes && (
                                  <Typography sx={{ mt: 1, fontStyle: "italic" }}>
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
        )}
      </Box>
    </>
  );
};

export default WithdrawHistory;
