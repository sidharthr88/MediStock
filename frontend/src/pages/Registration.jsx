import { useState } from "react";
import {Box, Button, Card, CardContent,TextField, Typography, Alert, CircularProgress,} from "@mui/material";

import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import api from "../services/api";

function Registration({ onBackToLogin, onBackToHome  }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("/auth/register", {
        username,
        email,
        password,
      });

        setUsername("");
        setEmail("");
        setPassword("");

        onBackToLogin();
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Registration failed. Please try again."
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
        background: "transparent",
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

            <Typography variant="h4" fontWeight="bold" color="#17324D">
              MediStock
            </Typography>

            <Typography color="text.secondary">
              Medical Store Stock & Expiry Tracker
            </Typography>
          </Box>

          <Typography variant="h6" mb={2} color="#17324D">
            Create Pharmacist Account
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          <Box component="form" onSubmit={handleRegister}>
            <TextField
              label="Username"
              fullWidth
              required
              margin="normal"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
                "&:hover": { bgcolor: "#19AD7C" },
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Create Account"
              )}
            </Button>
          </Box>

          <Box textAlign="center" mt={3}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?
            </Typography>

            <Button
              onClick={onBackToLogin}
              sx={{ textTransform: "none", color: "#008F68" }}
            >
              Back to Login
            </Button>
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

export default Registration;
