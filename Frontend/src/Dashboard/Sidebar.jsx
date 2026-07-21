import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  IconButton,
  Collapse,
} from "@mui/material";
import { useLocation, Link } from "react-router-dom";
import {
  Dashboard as DashboardIcon,
  Settings as SettingsIcon,
  Support as SupportIcon,
  Group as GroupIcon,
  BarChart as BarChartIcon,
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  ExpandLess,
  ExpandMore,
  AccountBalanceWallet as AccountBalanceWalletIcon,
  AccountBalance as AccountBalanceIcon,
  Receipt as ReceiptIcon,
  Diversity2 as Diversity2Icon,
  Groups as GroupsIcon,
  GroupWork as GroupWorkIcon,
  AccountTree as AccountTreeIcon,
  History as HistoryIcon,
} from "@mui/icons-material";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange";
import AssuredWorkloadIcon from "@mui/icons-material/AssuredWorkload";
import PriceChangeIcon from "@mui/icons-material/PriceChange";
import TransferWithinAStationIcon from "@mui/icons-material/TransferWithinAStation";
import logo from "../assets/image/RoyalGoldInd.png";
import { useUser } from "../context/UserContext";
import { useState } from "react";
import { useTheme } from "@mui/material/styles";
import HttpsIcon from "@mui/icons-material/Https";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";

const Sidebar = ({ collapsed, setCollapsed, onItemClick }) => {
  const location = useLocation();
  const { user } = useUser();
  const theme = useTheme();
  const role = user?.role || "user";

  const menuItems =
    role === "admin"
      ? [
          {
            text: "Dashboard",
            icon: <DashboardIcon />,
            path: "/admin/dashboard",
          },
          {
            text: "Users",
            icon: <GroupIcon />,
            path: "/admin/user-management",
          },
          {
            text: "Users Profile",
            icon: <GroupIcon />,
            path: "/admin/user-profile",
          },
          // { text: "Transaction Password Requests", icon: <HttpsIcon />, path: "/admin/transaction-password-requests" },
          {
            text: "Deleted Users",
            icon: <DeleteSweepIcon />,
            path: "/admin/deleted-users",
          },
          {
            text: "Depsoits Details",
            icon: <AccountBalanceWalletIcon />,
            path: "/admin/deposits-details",
          },
          {
            text: "Transfer Details",
            icon: <TransferWithinAStationIcon />,
            path: "/admin/transfer-amount-history",
          },
          {
            text: "Withdrawal History",
            icon: <PriceChangeIcon />,
            path: "/admin/withdrawal-history",
          },
          // { text: "Settings", icon: <SettingsIcon />, path: "/admin/settings" },
          // { text: "Reports", icon: <BarChartIcon />, path: "/admin/reports" },
        ]
      : [
          { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
          // {
          //   text: "Setting",
          //   icon: <SettingsIcon />,
          //   children: [
          //     { text: "Profile", icon: <GroupWorkIcon />, path: "/profile" },
          //     { text: "Wallet Address", icon: <AccountBalanceWalletIcon />, path: "/wallet" },
          //     { text: "Set Transaction Password", icon: <ReceiptIcon />, path: "/set-transaction-password" },
          //   ],
          // },
          {
            text: "Profile",
            icon: <GroupWorkIcon />,
            path: "/dashboard/profile",
          },
          // { text: "Wallet Address", icon: <AccountBalanceWalletIcon />, path: "/wallet" },
          {
            text: "Set Transaction Password",
            icon: <HttpsIcon />,
            path: "/dashboard/set-transaction-password",
          },
          {
            text: "Transfer",
            icon: <TransferWithinAStationIcon />,
            path: "/dashboard/transfer-amount",
          },
          {
            text: "Team Business",
            icon: <GroupsIcon />,
            path: "/dashboard/team-business",
          },
          {
            text: "Deposit",
            icon: <AccountBalanceIcon />,
            path: "/dashboard/deposit",
          },
          {
            text: "Withdraw ",
            icon: <PriceChangeIcon />,
            path: "/dashboard/withdraw",
          },
          {
            text: "Withdraw History",
            icon: <PriceChangeIcon />,
            path: "/dashboard/withdraw-history",
          },
          {
            text: "Exchange Rates",
            icon: <CurrencyExchangeIcon />,
            path: "/dashboard/all-currency-rates",
          },
          // {
          // {
          //   text: "Network",
          //   icon: <Diversity2Icon />,
          //   children: [
          //     { text: "All Team", icon: <GroupsIcon />, path: "/all-team" },
          //     { text: "Wallet Address", icon: <AccountBalanceWalletIcon />, path: "/wallet" },
          //     { text: "Unilevel", icon: <AccountTreeIcon />, path: "/unilevel" },
          //     { text: "Business History", icon: <HistoryIcon />, path: "/business-history" },
          //   ],
          // },
          // { text: "Support", icon: <SupportIcon />, path: "/support" },
          // { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
        ];

  const drawerWidth = collapsed ? 80 : 240;
  const [openParent, setOpenParent] = useState(null);

  const toggleSubmenu = (text) =>
    setOpenParent((prev) => (prev === text ? null : text));

  return (
    <Box
      sx={{
        width: drawerWidth,
        height: "100vh",
        bgcolor: theme.palette.background.paper,
        color: theme.palette.text.primary,
        p: 2,
        position: "fixed",
        left: 0,
        top: 0,
        transition: "width 0.3s ease",
        overflowX: "hidden",
        boxShadow: "2px 0 8px rgba(0,0,0,0.25)",
      }}
    >
      {/* Logo + Toggle */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          mb: 2,
        }}
      >
        {!collapsed && (
          <img
            src={logo}
            alt="Logo"
            style={{ width: "130px", height: "45px", objectFit: "contain" }}
          />
        )}
        <IconButton
          onClick={() => setCollapsed(!collapsed)}
          sx={{ color: theme.palette.text.primary }}
        >
          {collapsed ? <MenuIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2, bgcolor: theme.palette.divider }} />

      <List>
        {menuItems.map((item) => {
          const active = location.pathname === item.path;
          const open = openParent === item.text;

          return (
            <Box key={item.text}>
              <Tooltip
                title={collapsed ? item.text : ""}
                placement="right"
                arrow
              >
                <ListItemButton
                  component={item.path ? Link : "div"}
                  to={item.path || "#"}
                  onClick={() => {
                    if (item.children) toggleSubmenu(item.text);
                    onItemClick && onItemClick();
                  }}
                  selected={active}
                  sx={{
                    mb: 1,
                    borderRadius: 2,
                    px: collapsed ? 1.5 : 2,
                    py: 1,
                    color: active
                      ? theme.palette.primary.main
                      : theme.palette.text.primary,
                    bgcolor: active
                      ? theme.palette.action.selected
                      : "transparent",
                    "&:hover": {
                      bgcolor: theme.palette.action.hover,
                      color: theme.palette.primary.main,
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: active
                        ? theme.palette.primary.main
                        : theme.palette.text.secondary,
                      minWidth: "40px",
                      justifyContent: "center",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {!collapsed && (
                    <>
                      <ListItemText
                        primary={item.text}
                        primaryTypographyProps={{ fontSize: 14 }}
                      />
                      {item.children &&
                        (open ? <ExpandLess /> : <ExpandMore />)}
                    </>
                  )}
                </ListItemButton>
              </Tooltip>

              {/* Submenu */}
              {item.children && (
                <Collapse in={!collapsed && open} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {item.children.map((sub) => {
                      const subActive = location.pathname === sub.path;
                      return (
                        <ListItemButton
                          key={sub.text}
                          component={Link}
                          to={sub.path}
                          selected={subActive}
                          sx={{
                            ml: 4,
                            mb: 1,
                            borderRadius: 2,
                            color: subActive
                              ? theme.palette.primary.main
                              : theme.palette.text.secondary,
                            "&:hover": {
                              bgcolor: theme.palette.action.hover,
                              color: theme.palette.primary.main,
                            },
                          }}
                        >
                          <ListItemIcon
                            sx={{
                              fontSize: "18px",
                              color: subActive
                                ? theme.palette.primary.main
                                : theme.palette.text.secondary,
                              minWidth: "28px",
                            }}
                          >
                            {sub.icon}
                          </ListItemIcon>
                          <ListItemText
                            primary={sub.text}
                            primaryTypographyProps={{ fontSize: 13 }}
                          />
                        </ListItemButton>
                      );
                    })}
                  </List>
                </Collapse>
              )}
            </Box>
          );
        })}
      </List>
    </Box>
  );
};

export default Sidebar;
