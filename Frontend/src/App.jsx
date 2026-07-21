// src/App.jsx
import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AppRouter from "./router/AppRouter";

function App() {
  const theme = useTheme();

  return (
    <Box sx={{ bgcolor: theme.palette.background.default, minHeight: "100vh" }}>
      <AppRouter />
    </Box>
  );
}

export default App;
