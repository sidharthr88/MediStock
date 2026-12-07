import { useState } from "react";
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
} from "@mui/material";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Registration from "./pages/Registration";
import Dashboard from "./pages/Dashboard";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1565C0",
    },
    secondary: {
      main: "#00897B",
    },
    success: {
      main: "#2E7D32",
    },
    background: {
      default: "transparent",
      paper: "#FFFFFF",
    },
  },
});

function App() {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");

    if (token && username) {
      return { username };
    }

    return null;
  });

  const [currentPage, setCurrentPage] = useState("landing");

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("activePage");
    setUser(null);
    setCurrentPage("landing");
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {user ? (
        <Dashboard
          username={user.username}
          onLogout={handleLogout}
        />
      ) : currentPage === "login" ? (
        <Login
          onLogin={handleLogin}
          onRegister={() => setCurrentPage("register")}
          onBackToHome={() => setCurrentPage("landing")}
        />
      ) : currentPage === "register" ? (
        <Registration
          onBackToLogin={() => setCurrentPage("login")}
          onBackToHome={() => setCurrentPage("landing")}
        />
      ) : (
        <Landing
          onLogin={() => setCurrentPage("login")}
          onRegister={() => setCurrentPage("register")}
        />
      )}
    </ThemeProvider>
  );
}

export default App;
