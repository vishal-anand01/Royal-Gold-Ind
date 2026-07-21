import { Box, Typography, Switch, FormControlLabel } from "@mui/material";
import { useState } from "react";

const Settings = () => {
  const [notifications, setNotifications] = useState(true);

  return (
    <Box p={2}>
      <Typography variant="h5" gutterBottom>Settings</Typography>
      <FormControlLabel
        control={<Switch checked={notifications} onChange={() => setNotifications(!notifications)} />}
        label="Enable Notifications"
      />
    </Box>
  );
};

export default Settings;
