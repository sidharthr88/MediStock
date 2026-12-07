import {Box,Typography,Button,Container,Card,CardContent,} from "@mui/material";

import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";

function Landing({ onLogin, onRegister }) {
  const features = [
    {
      icon: <Inventory2OutlinedIcon />,
      title: "Smart Inventory",
      description:
        "Manage medicines, batches, suppliers and available stock in one place.",
    },
    {
      icon: <ReceiptLongOutlinedIcon />,
      title: "Easy Billing",
      description:
        "Generate bills with automatic stock deduction using FEFO.",
    },
    {
      icon: <EventAvailableOutlinedIcon />,
      title: "Expiry Tracking",
      description:
        "Monitor expiring and expired medicine batches to protect customers.",
    },
    {
      icon: <AssessmentOutlinedIcon />,
      title: "Sales Reports",
      description:
        "Track daily revenue, units sold and low-stock medicines.",
    },
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "transparent" }}>

      {/* Navbar */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: { xs: 2, md: 8 },
          py: 2,
          borderBottom: "5px solid #0d4c83",
          bgcolor: "#22c992",
        }}
      >
         {/* Logo and Brand Name */}

        <Box sx={{display: "flex",alignItems: "center",gap: 1,}}>
          <LocalPharmacyIcon
            sx={{ color: "#000d69", fontSize: 34 }}
          />

          <Typography
            variant="h5"
            fontWeight={800}
            color="#17324D"
          >
            MediStock
          </Typography>
        </Box>

        <Box display="flex" gap={1}>
          <Button
            onClick={onLogin}
            sx={{
              color: "#17324D",
              textTransform: "none",
            }}
          >
            Login
          </Button>

          <Button
            variant="contained"
            onClick={onRegister}
            sx={{
              bgcolor: "#22C992",
              textTransform: "none",
              "&:hover": {
                bgcolor: "#19AD7C",
              },
            }}
          >
            Get Started
          </Button>
        </Box>
      </Box>

      <Container maxWidth="lg">

        {/* Hero Section */}
        <Box
          sx={{
            textAlign: "center",
            py: { xs: 8, md: 12 },
            maxWidth: 850,
            mx: "auto",
          }}
        >
          <Typography
            variant="overline"
            fontWeight={700}
            sx={{
              color: "#008F68",
              letterSpacing: 2,
            }}
          >
            WELCOME PHARMACIST!
          </Typography>

          <Typography
            variant="h2"
            fontWeight={800}
            color="#17324D"
            sx={{
              mt: 2,
              fontSize: {
                xs: "2.3rem",
                md: "3.8rem",
              },
              lineHeight: 1.2,
            }}
          >
            Smarter Pharmacy Management Starts Here.
          </Typography>

          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              mt: 3,
              lineHeight: 1.8,
              fontWeight: 400,
            }}
          >
            Manage medicine inventory, track expiry dates, process
            sales and monitor your pharmacy with one simple platform.
          </Typography>

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 2,
              mt: 4,
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={onRegister}
              sx={{
                bgcolor: "#22C992",
                px: 4,
                py: 1.5,
                "&:hover": {
                  bgcolor: "#19AD7C",
                },
              }}
            >
              Create Account
            </Button>

            <Button
              variant="outlined"
              size="large"
              onClick={onLogin}
              sx={{
                color: "#0d8746",
                borderColor: "#209357",
                px: 4,
                py: 1.5,
              }}
            >
              Pharmacist Login
            </Button>
          </Box>
        </Box>

        {/* Features Section */}
        <Box sx={{ pb: 10 }}>

          {/* Section Heading */}
          <Box
            sx={{
              textAlign: "center",
              mb: 5,
              width: "100%",
            }}
          >
            <Typography
              variant="h4"
              fontWeight={800}
              color="#17324D"
            >
              Everything Your Pharmacy Needs
            </Typography>

            <Typography
              color="text.secondary"
              mt={1}
            >
              Simple tools to keep your pharmacy organised and efficient.
            </Typography>
          </Box>

          {/* Feature Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "repeat(4, minmax(0, 1fr))",
              },
              gap: 3,
              width: "100%",
            }}
          >
            {features.map((feature) => (
              <Card
                key={feature.title}
                elevation={0}
                sx={{
                  width: "100%",
                  height: 230,
                  boxSizing: "border-box",
                  border: "1px solid #E1EAF2",
                  borderRadius: 3,
                  transition: "0.2s",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow:
                      "0 8px 24px rgba(23,50,77,0.08)",
                  },
                }}
              >
                <CardContent
                  sx={{
                    p: 3,
                    height: "100%",
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    "&:last-child": {
                      pb: 3,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 2,
                      bgcolor: "#E5F9F1",
                      color: "#008F68",
                      mb: 2,
                      flexShrink: 0,
                    }}
                  >
                    {feature.icon}
                  </Box>

                  <Typography
                    variant="h6"
                    fontWeight={700}
                    color="#17324D"
                  >
                    {feature.title}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    variant="body2"
                    sx={{
                      mt: 1,
                      lineHeight: 1.7,
                    }}
                  >
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            textAlign: "center",
            py: 3,
            borderTop: "1px solid #E1EAF2",
          }}
        >
          <Typography
            color="text.secondary"
            variant="body2"
          >
            © 2026 MediStock. Smarter Pharmacy Management.
          </Typography>
        </Box>

      </Container>
    </Box>
  );
}

export default Landing;
