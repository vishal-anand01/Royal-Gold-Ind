import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import { Helmet } from "react-helmet-async";

// MUI Components
import {
  Box,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Button,
  Chip,
  Avatar,
  Stack,
} from "@mui/material";

const AdminUserProfilePage = () => {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
  const theme = useTheme();

  const API_URL = import.meta.env.VITE_API_BASE_URL.replace("/api", "");

  useEffect(() => {
    axios
      .get("/admin/users")
      .then((res) => setUsers(res.data.users))
      .catch((err) => console.error(err));
  }, []);

  return (
    <Box sx={{ p: 4, minHeight: "100vh" }}>
      <Helmet>
        <title>All User Profiles | ROYAL GOLDIND</title>
      </Helmet>
      <Typography variant="h4" fontWeight="bold" mb={4} color="primary">
        All User Profiles
      </Typography>

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table>
          <TableHead>
            <TableRow
              style={{
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
              }}
            >
              <TableCell>Photo</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Country</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow
                  key={user._id}
                  sx={{
                    "&:hover": {
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? theme.palette.action.hover // dark theme hover
                          : "#e3f2fd", // light theme hover
                      transition: "0.3s",
                    },
                  }}
                >
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Avatar
                        alt={user.fullName}
                        src={
                          user.profileImage
                            ? user.profileImage.startsWith("http")
                              ? user.profileImage
                              : `${API_URL}/uploads/${user.profileImage}`
                            : undefined
                        }
                      />
                    </Stack>
                  </TableCell>
                  <TableCell>{user.fullName}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.contactNumber}</TableCell>
                  <TableCell>{user.country}</TableCell>
                  <TableCell>
                    <Chip
                      label={user.role}
                      color={user.role === "admin" ? "success" : "info"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      onClick={() => navigate(`/admin/users/${user._id}`)}
                    >
                      View Profile
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* MOBILE CARDS */}
      <Box sx={{ display: { xs: "block", md: "none" }, mt: 4 }}>
        {users.map((user) => (
          <Paper key={user._id} sx={{ p: 3, mb: 2, boxShadow: 3 }}>
            <Stack direction="row" spacing={2} alignItems="center" mb={1}>
              <Avatar
                alt={user.fullName}
                src={
                  typeof user.profileImage === "string" &&
                  !user.profileImage.startsWith("http")
                    ? `/uploads/${user.profileImage}`
                    : user.profileImage || undefined
                }
              />
              <Typography variant="h6">{user.fullName}</Typography>
            </Stack>
            <Typography>
              <strong>Email:</strong> {user.username}
            </Typography>
            <Typography>
              <strong>Contact:</strong> {user.contactNumber}
            </Typography>
            <Typography>
              <strong>Country:</strong> {user.country}
            </Typography>
            <Stack direction="row" justifyContent="space-between" mt={2}>
              <Chip
                label={user.role}
                color={user.role === "admin" ? "success" : "info"}
              />
              <Button
                variant="contained"
                size="small"
                onClick={() => navigate(`/admin/users/${user._id}`)}
              >
                View Profile
              </Button>
            </Stack>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default AdminUserProfilePage;
