// src/Admin/AdminOverview.jsx
import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { Box, Typography, CircularProgress } from "@mui/material";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { useTheme } from "@mui/material/styles";
import { groupBy } from "lodash";
import { Helmet } from "react-helmet-async";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import {
  FaUsers,
  FaUserPlus,
  FaGlobe,
  FaCrown,
  FaChartLine,
  FaUserClock,
} from "react-icons/fa";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
} from "@mui/material";

const StatBox = ({ label, value, color, icon }) => (
  <div className="col-md-3 col-sm-6 mb-4">
    <div
      className="card shadow border-0 h-100"
      style={{
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
        color: "#fff",
      }}
    >
      <div className="card-body d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="mb-2 fs-3">{icon}</div>
          <p className="mb-1">{label}</p>
          <h5 className="fw-bold mb-0">{value}</h5>
        </div>
      </div>
    </div>
  </div>
);

// ✅ Chart options generator
const getChartOptions = (theme) => ({
  plugins: {
    legend: {
      labels: {
        color: theme.palette.text.primary, // Legend text color-----------
      },
    },
  },
  scales: {
    x: {
      ticks: { color: theme.palette.text.primary }, // X-axis labels---------
      grid: { color: theme.palette.divider }, // X-axis grid
    },
    y: {
      ticks: { color: theme.palette.text.primary }, // Y-axis labels---------
      grid: { color: theme.palette.divider }, // Y-axis grid--------
    },
  },
});

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const theme = useTheme();

  useEffect(() => {
    const updateLastLogin = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        await axios.put(
          "/user/update-last-login",
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      } catch (err) {
        console.error("Activity update failed:", err);
      }
    };

    // Update once when user opens dashboard
    updateLastLogin();

    // Keep updating every 15 minutes
    const interval = setInterval(updateLastLogin, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await axios.get("/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(data);
      } catch (err) {
        console.error("Error fetching admin stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <CircularProgress />
        <p className="mt-2">Loading dashboard...</p>
      </Box>
    );
  }

  if (!stats) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <p className="text-danger">Failed to load stats. Try again later.</p>
      </Box>
    );
  }

  // ✅ Safe charts with fallback arrays
  const userGrowthData = {
    labels: stats.userGrowth?.map((item) => item.date) || [],
    datasets: [
      {
        label: "Users per Day",
        data: stats.userGrowth?.map((item) => item.count) || [],
        borderColor: "#3b82f6",
        backgroundColor: "#3b82f633",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const userDistributionData = {
    labels: stats.userDistribution?.map((item) => item.country) || [],
    datasets: [
      {
        label: "Users by Country",
        data: stats.userDistribution?.map((item) => item.count) || [],
        backgroundColor: [
          "#6366f1",
          "#10b981",
          "#f59e0b",
          "#ef4444",
          "#8b5cf6",
        ],
      },
    ],
  };

  const activeVsInactiveData = {
    labels: ["Active", "Inactive"],
    datasets: [
      {
        label: "User Status",
        data: [stats.activeUsers || 0, stats.inactiveUsers || 0],
        backgroundColor: ["#16a34a", "#dc2626"],
      },
    ],
  };

  // 👇 Gradient function for Line Chart
  const getGradient = (ctx, color) => {
    if (!ctx) return color;
    const gradient = ctx.createLinearGradient(0, 0, 0, 180);
    gradient.addColorStop(0, `${color}88`);
    gradient.addColorStop(1, `${color}05`);
    return gradient;
  };

  // 👇 paymentTrend ko month-wise aggregate karo
  const monthlyData = Object.entries(
    groupBy(stats.paymentTrend, (p) => {
      const d = new Date(p.date);
      return `${d.getFullYear()}-${d.getMonth() + 1}`; // e.g. 2025-9
    })
  ).map(([month, arr]) => {
    const [y, m] = month.split("-");
    return {
      month: new Date(y, m - 1).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
      total: arr.reduce((sum, p) => sum + p.amount, 0),
    };
  });

  return (
    <Box sx={{ p: 3 }}>
      <Helmet>
        <title>Dashboard Overview | ROYAL GOLDIND</title>
      </Helmet>
      <Typography variant="h4" gutterBottom className="fw-bold">
        Admin Dashboard Overview
      </Typography>
      <p className="">Quick insights into users and activity</p>

      {/* Stats Row */}
      <div className="row">
        <StatBox
          label="Total Users"
          value={stats.totalUsers}
          color="#2563eb"
          icon={<FaUsers />}
        />
        <StatBox
          label="New Users Today"
          value={stats.newUsersToday}
          color="#0d9488"
          icon={<FaUserPlus />}
        />
        <StatBox
          label="Countries"
          value={stats.countriesRepresented}
          color="#9333ea"
          icon={<FaGlobe />}
        />
        <StatBox
          label="Top Country"
          value={stats.mostCommonCountry}
          color="#f59e0b"
          icon={<FaCrown />}
        />
      </div>

      <div className="row">
        <StatBox
          label="Active Users"
          value={stats.activeUsers}
          color="#16a34a"
          icon={<FaChartLine />}
        />
        <StatBox
          label="Inactive Users"
          value={stats.inactiveUsers}
          color="#dc2626"
          icon={<FaUserClock />}
        />
        <StatBox
          label="Growth Rate %"
          value={`${stats.growthRate}%`}
          color="#3b82f6"
          icon={<FaChartLine />}
        />
        <StatBox
          label="Avg Users/Country"
          value={
            stats.countriesRepresented
              ? Math.round(stats.totalUsers / stats.countriesRepresented)
              : 0
          }
          color="#8b5cf6"
          icon={<FaGlobe />}
        />
      </div>

      {/* Charts Row */}
      <div className="row mt-4">
        <div className="col-md-4 mb-4">
          <div
            className="card shadow-sm border-0 h-100"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
            }}
          >
            <div className="card-body">
              <h6 className="fw-bold mb-3">User Growth (Daily)</h6>
              <Line data={userGrowthData} options={getChartOptions(theme)} />
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div
            className="card shadow-sm border-0 h-100"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
            }}
          >
            <div className="card-body">
              <h6 className="fw-bold mb-3">User Distribution</h6>
              <Doughnut
                data={userDistributionData}
                options={{
                  plugins: {
                    legend: { labels: { color: theme.palette.text.primary } },
                  },
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div
            className="card shadow-sm border-0 h-100"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
            }}
          >
            <div className="card-body">
              <h6 className="fw-bold mb-3">Active vs Inactive</h6>
              <Bar
                data={activeVsInactiveData}
                options={getChartOptions(theme)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-4">
        {/* Total Available Balance (All Users) */}
        <div className="col-md-6 mb-4">
          <Box
            sx={{
              p: 3,
              bgcolor: theme.palette.background.paper,
              borderRadius: 3,
              boxShadow: 4,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* 💰 Header & Total Amount */}
            <Box>
              <Typography variant="h6" fontWeight="bold" mb={1}>
                💰 Total Available Balance
              </Typography>

              <Typography
                variant="h3"
                fontWeight="bold"
                color="success.main"
                sx={{ mb: 0.5 }}
              >
                ${stats.totalAvailableBalance?.toLocaleString() || 0}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: theme.palette.text.secondary,
                  mb: 2,
                }}
              >
                Total user balance across all accounts
              </Typography>
            </Box>

            {/* 📊 Dynamic Gradient Line Chart */}
            <Box sx={{ height: 200 }}>
              <Line
                data={{
                  labels:
                    stats.availableBalanceTrend?.map((m) => m.month) || [],
                  datasets: [
                    {
                      label: "Available Balance ($)",
                      data:
                        stats.availableBalanceTrend?.map((m) => m.total) || [],
                      borderColor: "#16a34a",
                      backgroundColor: (context) => {
                        const ctx = context.chart.ctx;
                        const gradient = ctx.createLinearGradient(0, 0, 0, 200);
                        gradient.addColorStop(0, "rgba(22, 163, 74, 0.4)");
                        gradient.addColorStop(1, "rgba(22, 163, 74, 0.05)");
                        return gradient;
                      },
                      fill: true,
                      tension: 0.35,
                      pointRadius: 4,
                      pointBackgroundColor: "#16a34a",
                      pointBorderColor: "#fff",
                      borderWidth: 2,
                      hoverBorderWidth: 3,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => `$${ctx.parsed.y.toLocaleString()}`,
                      },
                    },
                  },
                  scales: {
                    x: {
                      ticks: {
                        color: theme.palette.text.secondary,
                        font: { size: 11, family: "Poppins" },
                      },
                      grid: { display: false },
                    },
                    y: {
                      ticks: {
                        color: theme.palette.text.secondary,
                        callback: (v) => `$${v / 1000}k`,
                        font: { size: 11, family: "Poppins" },
                      },
                      grid: { color: theme.palette.divider },
                    },
                  },
                  elements: { line: { tension: 0.4 } },
                  animation: { duration: 1200, easing: "easeOutQuart" },
                }}
              />
            </Box>
          </Box>
        </div>

        {/* 🏦 Total Withdrawals */}
        <div className="col-md-6 mb-4">
          <Box
            sx={{
              p: 3,
              bgcolor: theme.palette.background.paper,
              borderRadius: 3,
              boxShadow: 4,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* Header + Total */}
            <Box>
              <Typography variant="h6" fontWeight="bold" mb={1}>
                🏦 Total Withdrawals
              </Typography>

              <Typography
                variant="h3"
                fontWeight="bold"
                color="error.main"
                sx={{ mb: 0.5 }}
              >
                ${stats.totalWithdrawnAmount?.toLocaleString() || 0}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: theme.palette.text.secondary,
                  mb: 2,
                }}
              >
                Monthly total withdrawal volume (approved only)
              </Typography>
            </Box>

            {/* 📊 Fancy Bar + Line Chart */}
            <Box sx={{ height: 220 }}>
              <Bar
                data={{
                  labels:
                    stats.withdrawalTrend?.map((w) =>
                      new Date(w.month + "-01").toLocaleDateString("en-US", {
                        month: "short",
                        year: "2-digit",
                      })
                    ) || [],
                  datasets: [
                    {
                      type: "bar",
                      label: "Withdrawn ($)",
                      data: stats.withdrawalTrend?.map((w) => w.total) || [],
                      backgroundColor: (context) => {
                        const ctx = context.chart.ctx;
                        const gradient = ctx.createLinearGradient(0, 0, 0, 200);
                        gradient.addColorStop(0, "rgba(229, 57, 53, 0.8)");
                        gradient.addColorStop(1, "rgba(229, 57, 53, 0.2)");
                        return gradient;
                      },
                      borderRadius: 6,
                      barThickness: 25,
                      order: 2,
                    },
                    {
                      type: "line",
                      label: "Trend Line",
                      data: stats.withdrawalTrend?.map((w) => w.total) || [],
                      borderColor: "#e53935",
                      backgroundColor: "rgba(229, 57, 53, 0.15)",
                      fill: true,
                      tension: 0.4,
                      pointRadius: 4,
                      pointBackgroundColor: "#fff",
                      pointBorderColor: "#e53935",
                      borderWidth: 2,
                      order: 1,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (ctx) =>
                          `$${ctx.parsed.y.toLocaleString("en-IN")} withdrawn`,
                      },
                    },
                  },
                  scales: {
                    x: {
                      ticks: {
                        color: theme.palette.text.secondary,
                        font: { size: 11, family: "Poppins" },
                      },
                      grid: { display: false },
                    },
                    y: {
                      ticks: {
                        color: theme.palette.text.secondary,
                        callback: (v) => `$${v / 1000}k`,
                        font: { size: 11, family: "Poppins" },
                      },
                      grid: { color: theme.palette.divider },
                    },
                  },
                  animation: {
                    duration: 1300,
                    easing: "easeOutQuart",
                  },
                }}
              />
            </Box>
          </Box>
        </div>
      </div>

      {/* Recent Users */}
      <div className="row mt-4">
        <div className="col-md-12">
          <div
            className="card shadow-sm border-0"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
            }}
          >
            <div className="card-body">
              <h6 className="fw-bold mb-3">Recent Users</h6>

              <TableContainer
                component={Paper}
                sx={{ backgroundColor: theme.palette.background.paper }}
              >
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: theme.palette.text.primary }}>
                        Profile
                      </TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>
                        Name
                      </TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>
                        Email
                      </TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>
                        Mobile
                      </TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>
                        Country
                      </TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>
                        Joined
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentUsers?.length > 0 ? (
                      stats.recentUsers.map((user, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            <Avatar
                              src={user.profilePic || ""}
                              alt={user.fullName || "User"}
                              sx={{
                                width: 40,
                                height: 40,
                                bgcolor: "primary.main",
                                color: "white",
                              }}
                            >
                              {user.fullName?.[0]?.toUpperCase()}
                            </Avatar>
                          </TableCell>
                          <TableCell sx={{ color: theme.palette.text.primary }}>
                            {user.fullName}
                          </TableCell>
                          <TableCell sx={{ color: theme.palette.text.primary }}>
                            {user.email || user.username}
                          </TableCell>
                          <TableCell sx={{ color: theme.palette.text.primary }}>
                            {user.mobile}
                          </TableCell>
                          <TableCell sx={{ color: theme.palette.text.primary }}>
                            {user.country}
                          </TableCell>
                          <TableCell sx={{ color: theme.palette.text.primary }}>
                            {new Date(user.createdAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          align="center"
                          sx={{ color: theme.palette.text.secondary }}
                        >
                          No recent users found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </div>
        </div>
      </div>
    </Box>
  );
};

export default AdminOverview;
