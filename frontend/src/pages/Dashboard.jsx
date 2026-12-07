import { useState, useEffect } from "react";
import api from "../services/api";
import Medicines from "./Medicines";
import StockIn from "./StockIn";
import Billing from "./Billing";
import Reports from "./Reports";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from "@mui/material";

import Navbar from "../components/Navbar";

import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

function Dashboard({ username, onLogout }) {
  const [sales, setSales] = useState({
    totalBills: 0,
    totalUnitsSold: 0,
    totalRevenue: 0,
  });

  const [medicineCount, setMedicineCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [expiringCount, setExpiringCount] = useState(0);
  const [inventory, setInventory] = useState([]);
  const [activePage, setActivePage] = useState(
  () => localStorage.getItem("activePage") || "Dashboard");

  useEffect(() => {
  localStorage.setItem("activePage", activePage);}, [activePage]);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const response = await api.get("/sales/summary/daily");
        setSales(response.data);
      } catch (error) {
        console.error("Failed to fetch daily sales:", error);
      }
    };

    const fetchMedicines = async () => {
      try {
        const response = await api.get("/medicines");
        setMedicineCount(response.data.length);
      } catch (error) {
        console.error("Failed to fetch medicines:", error);
      }
    };

    const fetchLowStock = async () => {
      try {
        const response = await api.get("/medicines/low-stock");
        setLowStockCount(response.data.length);
      } catch (error) {
        console.error("Failed to fetch low stock items:", error);
      }
    };

    const fetchExpiringBatches = async () => {
      try {
        const response = await api.get("/batches/expiring?days=30");
        setExpiringCount(response.data.length);
      } catch (error) {
        console.error("Failed to fetch expiring batches:", error);
      }
    };

    const fetchInventory = async () => {
      try {
        const response = await api.get("/medicines/search", {
          params: { name: "" },
        });

        setInventory(response.data);
      } catch (error) {
        console.error("Failed to fetch inventory:", error);
      }
    };

    fetchSales();
    fetchMedicines();
    fetchLowStock();
    fetchExpiringBatches();
    fetchInventory();
  }, []);

  const summaryCards = [
    {
      title: "Today's Sales",
      value: `₹${Number(sales.totalRevenue).toFixed(2)}`,
      icon: <ReceiptLongIcon />,
      color: "#1565C0",
    },
    {
      title: "Total Medicines",
      value: medicineCount,
      icon: <LocalPharmacyIcon />,
      color: "#00897B",
    },
    {
      title: "Low Stock Items",
      value: lowStockCount,
      icon: <WarningAmberIcon />,
      color: "#ED6C02",
    },
    {
      title: "Expiring Batches",
      value: expiringCount,
      icon: <EventBusyIcon />,
      color: "#2E7D32",
    },
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "transparent" }}>
      {/* Top navigation */}
      <Navbar
        username={username}
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={onLogout}
      />

      {/* Dashboard content */}
        {activePage === "Dashboard" && (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 }}}>
        <Typography variant="h4" fontWeight="bold" color="#acb0c3">
          Dashboard
        </Typography>

        

        {/* Summary cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },
            gap: 3,
            width: "100%",
          }}
        >
          {summaryCards.map((card) => (
            <Box key={card.title} sx={{ minWidth: 0 }}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  border: "1px solid #E1EAF2",
                  transition: "0.2s",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 6px 18px rgba(23,50,77,0.08)",
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography
                        color="text.secondary"
                        fontSize={14}
                        fontWeight={500}
                      >
                        {card.title}
                      </Typography>

                      <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{ mt: 1.5, color: "#17324D" }}
                      >
                        {card.value}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        bgcolor: `${card.color}15`,
                        color: card.color,
                        width: 48,
                        height: 48,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        "& .MuiSvgIcon-root": {
                          fontSize: 26,
                        },
                      }}
                    >
                      {card.icon}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>

        {/* Inventory overview */}
        <Card
          elevation={0}
          sx={{
            mt: 4,
            p: 3,
            borderRadius: 3,
            border: "1px solid #E1EAF2",
          }}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <Inventory2Icon color="primary" />

            <Typography variant="h6" fontWeight="bold">
              Inventory Overview
            </Typography>
          </Box>

          <TableContainer sx={{ mt: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F5F9FC" }}>
                  <TableCell>
                    <strong>Medicine</strong>
                  </TableCell>

                  <TableCell>
                    <strong>Manufacturer</strong>
                  </TableCell>

                  <TableCell>
                    <strong>Unit</strong>
                  </TableCell>

                  <TableCell align="right">
                    <strong>Available Stock</strong>
                  </TableCell>

                  <TableCell align="center">
                    <strong>Status</strong>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {inventory.map((medicine) => (
                  <TableRow key={medicine.medicineId}>
                    <TableCell>{medicine.medicineName}</TableCell>

                    <TableCell>{medicine.manufacturer}</TableCell>

                    <TableCell>{medicine.unit}</TableCell>

                    <TableCell align="right">
                      {medicine.availableQuantity}
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={
                          medicine.availableQuantity === 0
                            ? "Out of Stock"
                            : medicine.availableQuantity <= 10
                              ? "Low Stock"
                              : "In Stock"
                        }
                        color={
                          medicine.availableQuantity === 0
                            ? "error"
                            : medicine.availableQuantity <= 10
                              ? "warning"
                              : "success"
                        }
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}

                {inventory.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No medicines found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
                </Card>
      </Box>
      )}

      {/* Medicines page */}
      {activePage === "Medicines" && <Medicines />}

      {/* Stock In page */}
      {activePage === "Stock In" && <StockIn />}

      {/* Billing page */}
      {activePage === "Billing" && <Billing />}

      {/* Reports page */}
      {activePage === "Reports" && <Reports />}

    </Box>
  );
}

export default Dashboard;
