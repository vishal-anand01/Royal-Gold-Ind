import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  Typography,
  TextField,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Divider,
  Paper,
} from "@mui/material";
import axios from "../utils/axiosConfig";
import { useTheme } from "@mui/material/styles";
import { jwtDecode } from "jwt-decode";

export default function UserTransferPage() {
  const [users, setUsers] = useState([]);
  const [toUserId, setToUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [history, setHistory] = useState([]);
  const theme = useTheme();

  const token = localStorage.getItem("token");
  const currentUser = token ? jwtDecode(token) : null;

  // ✅ Fetch users
  useEffect(() => {
    axios
      .get("/transfer/list/users")
      .then((res) => setUsers(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error(err));
  }, []);

  // ✅ Fetch history
  useEffect(() => {
    axios
      .get("/transfer/history")
      .then((res) => setHistory(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error(err));
  }, []);

  const handleTransfer = async () => {
    try {
      if (!toUserId || !amount || amount <= 0) {
        return alert("⚠️ Please select a user and enter valid amount");
      }

      const res = await axios.post("/transfer/request", { toUserId, amount });
      alert(res.data?.message || "✅ Transfer request submitted");

      if (res.data?.transfer) {
        setHistory((prev) => [res.data.transfer, ...prev]);
      } else {
        const hRes = await axios.get("/transfer/history");
        setHistory(Array.isArray(hRes.data) ? hRes.data : []);
      }

      setToUserId("");
      setAmount("");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Something went wrong");
    }
  };

  const displayName = (userObj, backupName) => {
    // ✅ First preference: populated user fullName (if user still exists)
    if (userObj && userObj.fullName) return userObj.fullName;

    // ✅ Second preference: backupName (stored at creation)
    if (backupName) {
      // If already marked as deleted, show as-is
      if (backupName.toLowerCase().includes("(deleted user)"))
        return backupName;
      // else mark deleted gracefully
      return `${backupName} (deleted user)`;
    }

    // ✅ Fallback
    return "(deleted user)";
  };

  return (
    <Box p={{ xs: 2, sm: 4 }}>
      <Card
        sx={{ mb: 4, p: 3, borderRadius: 3, boxShadow: 4 }}
        style={{ backgroundColor: theme.palette.background.paper }}
      >
        <Typography variant="h6" gutterBottom color="primary">
          💸 Send Money
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            select
            fullWidth
            size="small"
            label="Select User"
            value={toUserId}
            onChange={(e) => setToUserId(e.target.value)}
          >
            {users.map((u) => (
              <MenuItem key={u._id} value={u._id}>
                {u.userId}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            type="number"
            fullWidth
            size="small"
            label="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button
            variant="contained"
            color="primary"
            fullWidth
            sx={{ py: 1.4, mt: 1, fontWeight: "bold", borderRadius: 2 }}
            onClick={handleTransfer}
          >
            🚀 Submit Transfer Request
          </Button>
        </Box>
      </Card>

      {/* ---------- HISTORY ---------- */}
      <Card sx={{ p: 3, borderRadius: 3, boxShadow: 6 }}>
        <Typography variant="h6" gutterBottom color="primary">
          📜 Transfer History
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Paper sx={{ width: "100%", overflow: "hidden" }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>
                  <b>From</b>
                </TableCell>
                <TableCell>
                  <b>To</b>
                </TableCell>
                <TableCell>
                  <b>Amount</b>
                </TableCell>
                <TableCell>
                  <b>Status</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.length > 0 ? (
                history.map((t) => (
                  <TableRow key={t._id} hover>
                    <TableCell>
                      {displayName(t.fromUser, t.fromUserName)}
                    </TableCell>
                    <TableCell>{displayName(t.toUser, t.toUserName)}</TableCell>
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
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    <Typography color="text.secondary">
                      No transfer history found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      </Card>
    </Box>
  );
}
