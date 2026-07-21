import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Menu,
  MenuItem,
  Tooltip,
  Avatar,
  InputBase,
  Badge,
  Divider,
} from "@mui/material";
import {
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  Logout as LogoutIcon,
  Brightness4,
  Brightness7,
  Menu as MenuIcon,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useUser } from "../context/UserContext";
import { useTheme } from "@mui/material/styles";
import { useThemeMode } from "../context/ThemeContext";
import { useNotifications } from "../context/NotificationContext"; // ✅ Notification hook-----

const Header = ({ drawerWidth, isMobile, handleDrawerToggle }) => {
  const navigate = useNavigate();

  // Local state for dropdowns
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [themeAnchor, setThemeAnchor] = useState(null);

  // Context hooks
  const { user, loading } = useUser();
  const { mode, toggleTheme } = useThemeMode();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const theme = useTheme();

  // Handlers------
  const handleMenu = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleThemeMenu = (e) => setThemeAnchor(e.currentTarget);
  const handleThemeClose = () => setThemeAnchor(null);

  return (
    <AppBar
      position="fixed"
      sx={{
        width: { sm: `calc(100% - ${drawerWidth}px)` },
        ml: { sm: `${drawerWidth}px` },
        bgcolor: theme.palette.background.paper,
        color: theme.palette.text.primary,
        boxShadow: 3,
        zIndex: (t) => t.zIndex.drawer + 1,
        transition: "all 0.3s ease",
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", px: 2 }}>
        {/* ===== LEFT SIDE ===== */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {isMobile && (
            <IconButton onClick={handleDrawerToggle}>
              <MenuIcon sx={{ color: theme.palette.text.primary }} />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {loading ? "Welcome..." : `Welcome, ${user?.name || "Guest"}`}
          </Typography>
        </Box>

        {/* ===== CENTER (Search) ===== */}
        {!isMobile && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              bgcolor: theme.palette.action.hover,
              borderRadius: 2,
              px: 2,
              py: 0.5,
              width: 300,
              color: theme.palette.text.primary,
            }}
          >
            <SearchIcon sx={{ mr: 1 }} />
            <InputBase
              placeholder="Search…"
              sx={{
                width: "100%",
                color: theme.palette.text.primary,
              }}
            />
          </Box>
        )}

        {/* ===== RIGHT SIDE ===== */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {/* 🌗 Theme Toggle */}
          <Tooltip title="Switch Theme">
            <IconButton onClick={handleThemeMenu}>
              {mode === "light" ? <Brightness7 /> : <Brightness4 />}
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={themeAnchor}
            open={Boolean(themeAnchor)}
            onClose={handleThemeClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <MenuItem
              selected={mode === "light"}
              onClick={() => {
                toggleTheme("light");
                handleThemeClose();
              }}
            >
              <Brightness7 sx={{ mr: 1 }} /> Light
            </MenuItem>
            <MenuItem
              selected={mode === "dark"}
              onClick={() => {
                toggleTheme("dark");
                handleThemeClose();
              }}
            >
              <Brightness4 sx={{ mr: 1 }} /> Dark
            </MenuItem>
          </Menu>

          {/* 🔔 Notifications (ADMIN ONLY) */}
          {user?.role === "admin" && (
            <>
              <Tooltip title="Notifications">
                <IconButton
                  color="inherit"
                  onClick={(e) => setNotifAnchor(e.currentTarget)}
                >
                  <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* Notification Dropdown */}
              <Menu
                anchorEl={notifAnchor}
                open={Boolean(notifAnchor)}
                onClose={() => setNotifAnchor(null)}
                PaperProps={{
                  sx: {
                    width: 340,
                    maxHeight: 420,
                    borderRadius: 2,
                    overflowY: "auto",
                  },
                }}
              >
                {/* Header */}
                <Box
                  sx={{
                    px: 2,
                    py: 1,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Notifications
                  </Typography>
                  <Typography
                    variant="body2"
                    color="primary"
                    sx={{ cursor: "pointer", fontWeight: 500 }}
                    onClick={() => markAllRead()}
                  >
                    Mark all read
                  </Typography>
                </Box>

                <Divider />

                {/* Notifications list */}
                {notifications.length === 0 ? (
                  <MenuItem disabled>
                    <Typography variant="body2">No notifications</Typography>
                  </MenuItem>
                ) : (
                  notifications.slice(0, 8).map((n) => (
                    <MenuItem
                      key={n._id}
                      onClick={() => {
                        markRead(n._id);
                        navigate(`/admin/notifications?focus=${n._id}`);
                        setNotifAnchor(null);
                      }}
                      sx={{
                        alignItems: "flex-start",
                        whiteSpace: "normal",
                        bgcolor: n.isRead ? "inherit" : "action.selected",
                        borderBottom: "1px solid rgba(0,0,0,0.05)",
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body2"
                          fontWeight={n.isRead ? 500 : 700}
                          color="text.primary"
                        >
                          {n.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {n.message}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.3 }}
                        >
                          {new Date(n.createdAt).toLocaleString()}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))
                )}

                <Divider />

                <MenuItem
                  onClick={() => {
                    setNotifAnchor(null);
                    navigate("/admin/notifications");
                  }}
                  sx={{
                    justifyContent: "center",
                    color: "primary.main",
                    fontWeight: 600,
                  }}
                >
                  View All Notifications
                </MenuItem>
              </Menu>
            </>
          )}

          {/* 👤 Avatar / Account */}
          <Tooltip title="Account">
            <IconButton onClick={handleMenu} sx={{ p: 0 }}>
              <Avatar
                src={user?.profileImage || ""}
                alt={user?.name || "User"}
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: theme.palette.primary.main,
                  color: theme.palette.getContrastText(theme.palette.primary.main),
                  fontWeight: "bold",
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </Avatar>
            </IconButton>
          </Tooltip>

          {/* Account Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          >
            <MenuItem onClick={handleLogout}>
              <LogoutIcon fontSize="small" sx={{ mr: 1 }} /> Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
