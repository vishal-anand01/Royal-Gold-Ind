import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import {
  Box, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Button
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const DeletedUsersList = () => {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDeleted = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await axios.get("/admin/deleted-users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // 🧹 Clean duplicate/renamed deleted emails
        const cleaned = data.map((u) => ({
          ...u,
          username: u.username.replace(/\+deleted-\d+/, ""), // remove +deleted-<timestamp>
        }));

        setUsers(cleaned);
      } catch (err) {
        console.error("Error fetching deleted users:", err);
      }
    };
    fetchDeleted();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight="bold" mb={2}>
        🗑️ Deleted Users
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>User ID</b></TableCell>
              <TableCell><b>Username</b></TableCell>
              <TableCell><b>Full Name</b></TableCell>
              <TableCell><b>Country</b></TableCell>
              <TableCell><b>Deleted At</b></TableCell>
              <TableCell><b>Action</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u._id}>
                <TableCell>{u.userId}</TableCell>
                <TableCell>{u.username}</TableCell>
                <TableCell>{u.fullName}</TableCell>
                <TableCell>{u.country}</TableCell>
                <TableCell>{new Date(u.deletedAt).toLocaleString()}</TableCell>
                <TableCell>
                  <Button
                    variant="outlined"
                    onClick={() => navigate(`/admin/deleted-users/${u._id}`)}
                  >
                    View Profile
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default DeletedUsersList;
