import { useState, useEffect } from "react";
import api from "../services/api";

import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
} from "@mui/material";

function Billing() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedMedicine, setSelectedMedicine] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [billItems, setBillItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [invoice, setInvoice] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await api.get("/medicines/search?name=");
        setMedicines(response.data);
      } catch (error) {
        console.error("Failed to load medicines:", error);
        setError("Unable to load medicines. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMedicines();
  }, []);

  const totalAmount = billItems.reduce(
    (total, item) => total + item.unitPrice * item.quantity,0);

const handleCheckout = async () => {
    setError("");
    setSuccess("");
    setInvoice(null);
    setCheckoutLoading(true);

    try {
        const response = await api.post("/sales", {
        items: billItems.map((item) => ({
            medicineId: item.medicineId,
            quantity: item.quantity,
        })),
        });

        const invoiceResponse = await api.get(
        `/sales/${response.data.saleId}`
        );

        setInvoice(invoiceResponse.data);

        setSuccess(
        `Bill #${response.data.saleId} created successfully!`
        );

        setBillItems([]);

        const medicinesResponse = await api.get(
        "/medicines/search?name="
        );
        setMedicines(medicinesResponse.data);

    } catch (err) {
        setError(
        err.response?.data?.error || "Failed to complete sale"
        );
    } finally {
        setCheckoutLoading(false);
    }
    };
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700} color="#17324D">
        Billing
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 0.5 }}>
        Customer Billing and managing Sales
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {success}
        </Alert>
      )}

      {/* Select Medicine */}
      <Card sx={{ mt: 3, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2}>
            Select Medicine
          </Typography>

          <TextField
            label="Search medicine by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
            placeholder="Enter medicine name..."
          />

          <Box sx={{ mt: 2 }}>
            {loading ? (
              <CircularProgress size={24} />
            ) : (
              medicines
                .filter((medicine) =>
                  medicine.medicineName
                    .toLowerCase()
                    .includes(search.toLowerCase())
                )
                .map((medicine) => (
                  <Box
                    key={medicine.medicineId}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: 2,
                      mb: 1,
                      border: "1px solid #E1EAF2",
                      borderRadius: 2,
                    }}
                  >
                    <Box>
                      <Typography fontWeight={600}>
                        {medicine.medicineName}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        {medicine.manufacturer} | {medicine.unit}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        Available: {medicine.availableQuantity}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Typography fontWeight={600} color="primary">
                        ₹{medicine.unitPrice}
                      </Typography>

                      <Button
                        variant="contained"
                        size="small"
                        disabled={medicine.availableQuantity === 0}
                        onClick={() => {
                          setSelectedMedicine(medicine);
                          setQuantity(1);
                          setError("");
                        }}
                      >
                        Add to Bill
                      </Button>
                    </Box>
                  </Box>
                ))
            )}
          </Box>

          {/* Quantity Selection */}
          {selectedMedicine && (
            <Box
              sx={{
                mt: 3,
                p: 2,
                border: "1px solid #E1EAF2",
                borderRadius: 2,
                bgcolor: "#F5F9FC",
              }}
            >
              <Typography fontWeight={600} mb={2}>
                Selected: {selectedMedicine.medicineName}
              </Typography>

              <TextField
                label="Quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                inputProps={{
                  min: 1,
                  max: selectedMedicine.availableQuantity,
                }}
                sx={{ width: 180, mr: 2 }}
              />

              <Button
                variant="contained"
                onClick={() => {
                  const existingItem = billItems.find(
                    (item) => item.medicineId === selectedMedicine.medicineId
                    );

                    const currentQuantity = existingItem ? existingItem.quantity : 0;
                    const totalQuantity = currentQuantity + quantity;
                    if (
                    !Number.isInteger(quantity) ||
                    quantity < 1 ||
                    totalQuantity > selectedMedicine.availableQuantity
                    ) {
                    setError(
                        `Insufficient stock! Only ${
                        selectedMedicine.availableQuantity - currentQuantity
                        } more units available for this medicine.`
                    );
                    return;
                    }

                  setError("");

                  setBillItems((prev) => {
                    const existingItem = prev.find(
                      (item) =>
                        item.medicineId === selectedMedicine.medicineId
                    );

                    if (existingItem) {
                      return prev.map((item) =>
                        item.medicineId === selectedMedicine.medicineId
                          ? { ...item, quantity: item.quantity + quantity }
                          : item
                      );
                    }

                    return [
                      ...prev,
                      { ...selectedMedicine, quantity },
                    ];
                  });

                  setSelectedMedicine("");
                  setQuantity(1);
                }}
              >
                Confirm Selection
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Current Bill */}
      <Card sx={{ mt: 3, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2}>
            Current Bill
          </Typography>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F5F9FC" }}>
                  <TableCell>Medicine</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right">Quantity</TableCell>
                  <TableCell align="right">Subtotal</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {billItems.map((item) => (
                  <TableRow key={item.medicineId}>
                    <TableCell>{item.medicineName}</TableCell>
                    <TableCell align="right">
                      ₹{item.unitPrice}
                    </TableCell>
                    <TableCell align="right">
                      {item.quantity}
                    </TableCell>
                    <TableCell align="right">
                      ₹{(item.unitPrice * item.quantity).toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        color="error"
                        size="small"
                        onClick={() =>
                          setBillItems((prev) =>
                            prev.filter(
                              (medicine) =>
                                medicine.medicineId !== item.medicineId
                            )
                          )
                        }
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {billItems.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No items added to the bill yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Total Amount */}
          <Box
            sx={{
              mt: 3,
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              Total Amount:
            </Typography>

            <Typography variant="h5" fontWeight={700} color="primary">
              ₹{totalAmount.toFixed(2)}
            </Typography>
          </Box>

          {/* Checkout */}
          <Box
            sx={{
              mt: 3,
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
           <Button
            variant="contained"
            color="success"
            size="large"
            disabled={billItems.length === 0 || checkoutLoading}
            onClick={handleCheckout}
            >
            {checkoutLoading ? (
                <CircularProgress size={24} color="inherit" />
            ) : (
                "Complete Sale"
            )}
            </Button>
          </Box>
        </CardContent>
      </Card>
            {invoice && (
        <Card
          id="invoice-print"
          sx={{ mt: 3, borderRadius: 3, border: "1px solid #E1EAF2" }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box textAlign="center" mb={3}>
              <Typography variant="h4" fontWeight={700} color="#00897B">
                MediStock
              </Typography>
              <Typography color="text.secondary">
                Medical Store Invoice
              </Typography>
            </Box>

            <Box display="flex" justifyContent="space-between" mb={3}>
              <Box>
                <Typography fontWeight={600}>
                  Invoice: INV-{String(invoice.saleId).padStart(6, "0")}
                </Typography>
                <Typography variant="body2">
                  Pharmacist: {invoice.pharmacistName}
                </Typography>
              </Box>

              <Typography variant="body2">
                Date: {new Date(invoice.createdAt).toLocaleString("en-IN")}
              </Typography>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#F5F9FC" }}>
                    <TableCell>Medicine</TableCell>
                    <TableCell>Batch</TableCell>
                    <TableCell align="right">Quantity</TableCell>
                    <TableCell align="right">Unit Price</TableCell>
                    <TableCell align="right">Subtotal</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {invoice.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.medicineName}</TableCell>
                      <TableCell>{item.batchNumber}</TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                      <TableCell align="right">
                        ₹{Number(item.unitPrice).toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        ₹{Number(item.subtotal).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box display="flex" justifyContent="flex-end" mt={3}>
              <Typography variant="h5" fontWeight={700}>
                Total: ₹{Number(invoice.totalAmount).toFixed(2)}
              </Typography>
            </Box>

            <Typography textAlign="center" mt={4} color="text.secondary">
              Thank you for choosing MediStock!
            </Typography>

            <Box
              className="no-print"
              display="flex"
              justifyContent="center"
              mt={3}
            >
              <Button
                variant="contained"
                color="success"
                onClick={() => window.print()}
              >
                Print / Save as PDF
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}

export default Billing;
