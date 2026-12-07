
import * as React from "react";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";

import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";

const pages = ["Dashboard", "Medicines", "Stock In", "Billing", "Reports"];

function Navbar({ username, activePage, onNavigate, onLogout }) {
  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleNavigate = (page) => {
    onNavigate(page);
    handleCloseNavMenu();
  };

  const handleLogout = () => {
    handleCloseUserMenu();
    onLogout();
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        bgcolor: "#22c992",
        color: "#ebedf0",
        borderBottom: "5px solid #0d4c83",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: "72px" }}>

          {/* Brand */}
          <LocalPharmacyIcon
            sx={{ color: "#17324D", fontSize: 34, mr: 1 }}
          />

          <Typography
            variant="h5"
            noWrap
            sx={{
              fontWeight: 700,
              color: "#17324D",
              flexGrow: { xs: 1, md: 0 },
              mr: { md: 5 },
            }}
          >
            MediStock
          </Typography>

          {/* Mobile navigation */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              onClick={handleOpenNavMenu}
              sx={{ color: "#051d36" }}
            >
              <MenuIcon />
            </IconButton>

            <Menu
              anchorEl={anchorElNav}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              {pages.map((page) => (
                <MenuItem
                  key={page}
                  selected={activePage === page}
                  onClick={() => handleNavigate(page)}
                >
                  {page}
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* Desktop navigation */}
          <Box
            sx={{
              flexGrow: 1,
              display: { xs: "none", md: "flex" },
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 1,
            }}
          >
            {pages.map((page) => (
              <Button
                key={page}
                onClick={() => onNavigate(page)}
                sx={{
                  color: activePage === page ? "#1565C0" : "#092645",
                  bgcolor: activePage === page ? "#EAF2FA" : "transparent",
                  fontWeight: activePage === page ? 700 : 500,
                  textTransform: "none",
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  "&:hover": {
                    bgcolor: "#EAF2FA",
                  },
                }}
              >
                {page}
              </Button>
            ))}
          </Box>

          {/* Profile icon and logout menu */}
          <Box sx={{ flexGrow: 0, ml: 2 }}>
            <Tooltip title="Account options">
              <IconButton
                onClick={handleOpenUserMenu}
                sx={{ color: "#ffffff" }}
              >
                <AccountCircleIcon sx={{ fontSize: 32 }} />
              </IconButton>
            </Tooltip>

            <Menu
              sx={{ mt: 1 }}
              anchorEl={anchorElUser}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              <MenuItem disabled>
                <Typography fontWeight={600}>
                  {username}
                </Typography>
              </MenuItem>

              <MenuItem onClick={handleLogout}>
                <LogoutIcon
                  fontSize="small"
                  sx={{ mr: 1, color: "#D32F2F" }}
                />
                <Typography color="error">
                  Sign Out
                </Typography>
              </MenuItem>
            </Menu>
          </Box>

        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;
