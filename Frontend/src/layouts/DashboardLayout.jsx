import { Box, CssBaseline, Drawer, useMediaQuery } from "@mui/material";
import { useState } from "react";
import Sidebar from "../Dashboard/Sidebar";
import Header from "../Dashboard/Header";

const DashboardLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const isMobile = useMediaQuery("(max-width:600px)");

  const drawerWidth = collapsed ? 80 : 240;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* Header */}
      <Header
        drawerWidth={drawerWidth}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        isMobile={isMobile}
        handleDrawerToggle={handleDrawerToggle}
      />

      {/* Sidebar - Desktop */}
      {!isMobile && (
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      )}

      {/* Sidebar - Mobile (temporary drawer) */}
      {isMobile && (
        <Drawer
          anchor="left"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }} // Better mobile perf
          sx={{
            "& .MuiDrawer-paper": {
              width: 240,
              boxSizing: "border-box",
              bgcolor: "#1e293b",
              color: "#fff",
            },
          }}
        >
          <Sidebar
            collapsed={false}
            setCollapsed={setCollapsed}
            onItemClick={handleDrawerToggle} // Close drawer after menu click
          />
        </Drawer>
      )}

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
          ml: !isMobile ? `${drawerWidth}px` : 0,
          transition: "margin 0.3s ease",
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default DashboardLayout;
