import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { useTheme } from "@mui/material/styles";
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
  IconButton,
  Collapse,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  MoreVert,
} from "@mui/icons-material";

const AdminDeposits = () => {
  const theme = useTheme();

  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openRow, setOpenRow] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedDeposit, setSelectedDeposit] = useState(null);

  useEffect(() => {
    fetchDeposits();
  }, []);

  const fetchDeposits = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/admin/deposits");
      setDeposits(res.data || []);
    } catch {
      setError("❌ Failed to load deposits");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- ACTIONS ---------------- */
  const updateStatus = async (id, action) => {
    if (!window.confirm(`Are you sure to ${action}?`)) return;

    try {
      if (action === "approve") {
        await axios.post(`/admin/deposit/${id}/approve`);
      } else if (action === "reject") {
        await axios.post(`/admin/deposit/${id}/reject`);
      } else if (action === "delete") {
        await axios.delete(`/admin/deposit/${id}`);
      }

      fetchDeposits();
    } catch (err) {
      alert(err.response?.data?.message || "Action failed");
    }
  };

  const getStatusChip = (status) => {
    return {
      pending: <Chip label="⏳ Pending" color="warning" />,
      approved: <Chip label="✅ Approved" color="success" />,
      rejected: <Chip label="❌ Rejected" color="error" />,
    }[status];
  };

  return (
    <Box sx={{ p: 2, backgroundColor: theme.palette.background.paper }}>
      <Typography
        variant="h6"
        align="center"
        sx={{ mb: 2, fontWeight: "bold" }}
      >
        Deposit History (Admin)
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Details</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {deposits.map((d, index) => (
                <React.Fragment key={d._id}>
                  <TableRow>
                    <TableCell>
                      <strong>{d.userId?.fullName}</strong>
                      <br />
                      <small>{d.userId?.username}</small>
                    </TableCell>

                    <TableCell>${d.amount}</TableCell>
                    <TableCell>{getStatusChip(d.status)}</TableCell>
                    <TableCell>
                      {new Date(d.createdAt).toLocaleString("en-IN")}
                    </TableCell>

                    <TableCell>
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
                    </TableCell>

                    <TableCell>
                      <IconButton
                        onClick={(e) => {
                          setAnchorEl(e.currentTarget);
                          setSelectedDeposit(d);
                        }}
                      >
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  </TableRow>

                  {/* DETAILS */}
                  {/* DETAILS */}
                  <TableRow>
                    <TableCell colSpan={6} sx={{ p: 0 }}>
                      <Collapse
                        in={openRow === index}
                        timeout="auto"
                        unmountOnExit
                      >
                        <Box
                          sx={{
                            p: 2,
                            backgroundColor: theme.palette.action.hover,
                            borderTop: "1px solid #ddd",
                          }}
                        >
                          {/* COMMON DETAILS */}
                          <Typography
                            sx={{
                              mt: 1,
                              fontSize: 13,
                              color: "text.secondary",
                            }}
                          >
                            <strong>Deposit Method:</strong> {d.depositMethod}
                          </Typography>

                          <Typography
                            sx={{
                              mt: 1,
                              fontSize: 13,
                              color: "text.secondary",
                            }}
                          >
                            <strong>Amount:</strong>{" "}
                            {d.amountType === "INR"
                              ? `₹ ${d.amount.toLocaleString("en-IN")}`
                              : `$ ${d.amount.toLocaleString()}`}{" "}
                            ({d.amountType})
                          </Typography>

                          {/* BANK DETAILS */}
                          {d.depositMethod === "BANK" && (
                            <>
                              <Typography
                                fontWeight="bold"
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                🏦 Bank Details
                              </Typography>

                              <Typography
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                <strong>Account Holder:</strong>{" "}
                                {d.bankDetails?.accountHolderName || "-"}
                              </Typography>

                              <Typography
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                <strong>Bank Name:</strong>{" "}
                                {d.bankDetails?.bankName || "-"}
                              </Typography>

                              <Typography
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                <strong>Account Number:</strong>{" "}
                                {d.bankDetails?.accountNumber || "-"}
                              </Typography>

                              <Typography
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                <strong>IFSC Code:</strong>{" "}
                                {d.bankDetails?.ifscCode || "-"}
                              </Typography>

                              <Typography
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                <strong>Branch Name:</strong>{" "}
                                {d.bankDetails?.branchName || "-"}
                              </Typography>
                            </>
                          )}

                          {/* USDT DETAILS */}
                          {(d.depositMethod === "USDT_BEP20" ||
                            d.depositMethod === "USDT_TRC20") && (
                            <>
                              
                              <Typography
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                <strong>Deposit Method:</strong>{" "}
                                {d.depositMethod}
                              </Typography>

                              <Typography
                                sx={{
                                  mt: 1,
                                  fontSize: 13,
                                  color: "text.secondary",
                                }}
                              >
                                <strong>Wallet Address / ID:</strong>{" "}
                                {d.walletAddress || "-"}
                              </Typography>
                            </>
                          )}

                          {/* NOTES */}
                          {d.notes && (
                            <Typography
                              sx={{
                                mt: 1,
                                fontSize: 13,
                                color: "text.secondary",
                              }}
                            >
                              <strong>Notes:</strong> {d.notes}
                            </Typography>
                          )}

                          {/* STATUS META */}
                          <Typography
                            sx={{
                              mt: 1,
                              fontSize: 13,
                              color: "text.secondary",
                            }}
                          >
                            <strong>Status:</strong> {d.status} <br />
                            <strong>Requested At:</strong>{" "}
                            {new Date(d.createdAt).toLocaleString("en-IN")}
                          </Typography>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ACTION MENU */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem disabled>Status: {selectedDeposit?.status}</MenuItem>
        <MenuItem onClick={() => updateStatus(selectedDeposit._id, "approve")}>
          Approve
        </MenuItem>
        <MenuItem onClick={() => updateStatus(selectedDeposit._id, "reject")}>
          Reject
        </MenuItem>
        <MenuItem onClick={() => updateStatus(selectedDeposit._id, "delete")}>
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default AdminDeposits;
