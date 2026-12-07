import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";

import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import api from "../services/api";

function Login({ onLogin, onRegister, onBackToHome }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        username,
        password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("username", response.data.username);

      onLogin(response.data);
    } catch (err) {
      setError(
        err.response?.data?.error || "Invalid username or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "transparent",
        p: 2,
      }}
    >
      <Card
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 3,
          border: "1px solid #E1EAF2",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box textAlign="center" mb={3}>
            <LocalPharmacyIcon
              sx={{ fontSize: 48, color: "#22C992" }}
            />

            <Typography
              variant="h4"
              fontWeight="bold"
              color="#17324D"
            >
              MediStock
            </Typography>

            <Typography color="text.secondary">
              Medical Store Stock & Expiry Tracker
            </Typography>
          </Box>

          <Typography variant="h6" mb={2} color="#17324D">
            Pharmacist Login
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleLogin}>
            <TextField
              label="Username"
              fullWidth
              required
              margin="normal"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{
                mt: 3,
                py: 1.3,
                bgcolor: "#22C992",
                "&:hover": {
                  bgcolor: "#19AD7C",
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Login"
              )}
            </Button>
          </Box>

          <Box textAlign="center" mt={3}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?
            </Typography>

            <Button
              onClick={onRegister}
              sx={{
                textTransform: "none",
                color: "#008F68",
              }}
            >
              Create Account
            </Button>
          </Box>
          <Box textAlign="center" mt={2}>
            <Button
              onClick={onBackToHome}
              sx={{
                textTransform: "none",
                color: "#17324D",
              }}
            >
               Back to Home
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Login;
