import { useState, useEffect } from "react";
import api from "../services/api";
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
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";

function Reports() {
  const [expiringBatches, setExpiringBatches] = useState([]);
  const [expiredBatches, setExpiredBatches] = useState([]);
  const [lowStockMedicines, setLowStockMedicines] = useState([]);
  const [expiryDays, setExpiryDays] = useState(30);

  const [dailySales, setDailySales] = useState({
    totalBills: 0,
    totalUnitsSold: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError("");

        const [
        expiredResponse,
        lowStockResponse,
        salesResponse,
        ] = await Promise.all([
        api.get("/batches/expired"),
        api.get("/medicines/low-stock"),
        api.get("/sales/summary/daily"),
        ]);

        setExpiredBatches(expiredResponse.data);
        setLowStockMedicines(lowStockResponse.data);
        setDailySales(salesResponse.data);
      } catch (error) {
        console.error("Reports API Error:", {
            url: error.config?.url,
            status: error.response?.status,
            response: error.response?.data,
            message: error.message,
        });

        setError(
            `Failed to load reports: ${
            error.response?.status || error.message
            }`
        );
        } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  useEffect(() => {
    const fetchExpiringBatches = async () => {
        try {
        const response = await api.get(
            `/batches/expiring?days=${expiryDays}`
        );

        setExpiringBatches(response.data);
        } catch (error) {
        console.error("Failed to fetch expiring batches:", error);
        }
    };

    fetchExpiringBatches();

    }, [expiryDays]);
  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      <Typography variant="h4" fontWeight={700} color="#17324D">
        Reports
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 0.5 }}>
        Monitor stock, expiry dates and daily sales.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Daily Sales Summary */}
          <Box
            sx={{
              mt: 3,
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 3,
            }}
          >
            <Card
              elevation={0}
              sx={{ border: "1px solid #E1EAF2", borderRadius: 3 }}
            >
              <CardContent>
                <Typography color="text.secondary">
                  Total Bills Today
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={700}
                  color="#1565C0"
                  mt={1}
                >
                  {dailySales.totalBills}
                </Typography>
              </CardContent>
            </Card>

            <Card
              elevation={0}
              sx={{ border: "1px solid #E1EAF2", borderRadius: 3 }}
            >
              <CardContent>
                <Typography color="text.secondary">
                  Units Sold Today
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={700}
                  color="#00897B"
                  mt={1}
                >
                  {dailySales.totalUnitsSold}
                </Typography>
              </CardContent>
            </Card>

            <Card
              elevation={0}
              sx={{ border: "1px solid #E1EAF2", borderRadius: 3 }}
            >
              <CardContent>
                <Typography color="text.secondary">
                  Revenue Today
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={700}
                  color="#2E7D32"
                  mt={1}
                >
                  ₹{Number(dailySales.totalRevenue).toFixed(2)}
                </Typography>
              </CardContent>
            </Card>
          </Box>

        {/* Expiring Batches */}
            <Card
            elevation={0}
            sx={{
                mt: 4,
                border: "1px solid #E1EAF2",
                borderRadius: 3,
            }}
            >
            <CardContent>
                <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 2,
                }}
                >
                <Box>
                    <Typography variant="h6" fontWeight={700} color="#17324D">
                    Expiring Batches
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                    Batches approaching their expiry date.
                    </Typography>
                </Box>

                <ToggleButtonGroup
                    value={expiryDays}
                    exclusive
                    onChange={(event, newValue) => {
                    if (newValue !== null) {
                        setExpiryDays(newValue);
                    }
                    }}
                    size="small"
                    color="primary"
                >
                    <ToggleButton value={30}>30 Days</ToggleButton>
                    <ToggleButton value={60}>60 Days</ToggleButton>
                    <ToggleButton value={90}>90 Days</ToggleButton>
                </ToggleButtonGroup>
                </Box>
                          <TableContainer sx={{ mt: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F5F9FC" }}>
                      <TableCell><strong>Medicine</strong></TableCell>
                      <TableCell><strong>Batch Number</strong></TableCell>
                      <TableCell><strong>Supplier</strong></TableCell>
                      <TableCell><strong>Expiry Date</strong></TableCell>
                      <TableCell align="right"><strong>Quantity</strong></TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {expiringBatches.map((batch) => (
                      <TableRow key={batch.id}>
                        <TableCell>{batch.medicine?.name}</TableCell>
                        <TableCell>{batch.batchNumber}</TableCell>
                        <TableCell>{batch.supplier?.name}</TableCell>
                        <TableCell>{batch.expiryDate}</TableCell>
                        <TableCell align="right">{batch.quantity}</TableCell>
                      </TableRow>
                    ))}

                    {expiringBatches.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No batches expiring within {expiryDays} days.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Low Stock Medicines */}
          <Card
            elevation={0}
            sx={{
              mt: 4,
              border: "1px solid #E1EAF2",
              borderRadius: 3,
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight={700} color="#17324D">
                Low Stock Medicines
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Medicines whose available quantity is below their stock
                threshold.
              </Typography>

              <TableContainer sx={{ mt: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F5F9FC" }}>
                      <TableCell><strong>Medicine</strong></TableCell>
                      <TableCell><strong>Manufacturer</strong></TableCell>
                      <TableCell align="right">
                        <strong>Available Stock</strong>
                      </TableCell>
                      <TableCell align="right">
                        <strong>Threshold</strong>
                      </TableCell>
                      <TableCell align="center">
                        <strong>Status</strong>
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {lowStockMedicines.map((medicine) => (
                      <TableRow key={medicine.medicineId}>
                        <TableCell>{medicine.medicineName}</TableCell>
                        <TableCell>{medicine.manufacturer}</TableCell>
                        <TableCell align="right">
                          {medicine.availableQuantity}
                        </TableCell>
                        <TableCell align="right">
                          {medicine.lowStockThreshold}
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={
                              medicine.availableQuantity === 0
                                ? "Out of Stock"
                                : "Low Stock"
                            }
                            color={
                              medicine.availableQuantity === 0
                                ? "error"
                                : "warning"
                            }
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}

                    {lowStockMedicines.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No low-stock medicines found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
                    {/* Expired Batches */}
          <Card
            elevation={0}
            sx={{
              mt: 4,
              border: "1px solid #E1EAF2",
              borderRadius: 3,
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight={700} color="#17324D">
                Expired Batches
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Batches that have passed their expiry date and still have stock.
              </Typography>

              <TableContainer sx={{ mt: 2, overflowX: "auto" }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F5F9FC" }}>
                      <TableCell><strong>Medicine</strong></TableCell>
                      <TableCell><strong>Batch Number</strong></TableCell>
                      <TableCell><strong>Expiry Date</strong></TableCell>
                      <TableCell align="right"><strong>Quantity</strong></TableCell>
                      <TableCell align="center"><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {expiredBatches.map((batch) => (
                      <TableRow key={batch.id}>
                        <TableCell>{batch.medicine?.name}</TableCell>
                        <TableCell>{batch.batchNumber}</TableCell>
                        <TableCell>{batch.expiryDate}</TableCell>
                        <TableCell align="right">{batch.quantity}</TableCell>
                        <TableCell align="center">
                          <Chip label="Expired" color="error" size="small" />
                        </TableCell>
                      </TableRow>
                    ))}

                    {expiredBatches.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No expired batches with available stock.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}

export default Reports;
