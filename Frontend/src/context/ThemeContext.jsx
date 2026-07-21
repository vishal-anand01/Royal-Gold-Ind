// src/context/ThemeContext.jsx
import React, { createContext, useContext, useState, useMemo, useEffect } from "react";
import { createTheme, ThemeProvider as MuiThemeProvider, CssBaseline } from "@mui/material";

const ThemeContext = createContext();

export const useThemeMode = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  // ✅ Default Dark Theme
  const savedTheme = localStorage.getItem("theme");
  const initialTheme =
    savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";

  const [mode, setMode] = useState(initialTheme);

  const toggleTheme = (newMode) => {
    if (newMode === "light" || newMode === "dark") {
      setMode(newMode);
      localStorage.setItem("theme", newMode);
    }
  };

  // ✅ Apply theme + smooth transition
  useEffect(() => {
    document.body.setAttribute("data-theme", mode);
    document.body.style.transition = "background-color 0.3s ease, color 0.3s ease";
  }, [mode]);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === "light"
            ? {
              primary: { main: "#1e3a8a" },
              background: { default: "#f1f5f9", paper: "#ffffff" },
              text: { primary: "#0f172a", secondary: "#475569" },
            }
            : {
              primary: { main: "#60a5fa" },
              background: { default: "#0f172a", paper: "#1e293b" },
              text: { primary: "#f1f5f9", secondary: "#cbd5e1" },
            }),
        },
      }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline /> {/* ✅ Auto applies dark/light colors to body */}
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
