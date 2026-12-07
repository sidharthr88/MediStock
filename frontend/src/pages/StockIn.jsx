import { useState, useEffect } from "react";
import api from "../services/api";
import {Box,Typography,Card,CardContent,TextField,Button,MenuItem,Table,TableBody,
  TableCell,TableContainer,TableHead,TableRow,Dialog,DialogTitle,DialogContent,DialogActions,
  CircularProgress,Alert,} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

function StockIn() {
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [openSupplierForm, setOpenSupplierForm] = useState(false);
  const [supplierData, setSupplierData] = useState({
    name: "",
    contactNumber: "",
    email: "",
  });

  const [supplierError, setSupplierError] = useState("");
  const [supplierLoading, setSupplierLoading] = useState(false);
  const [formData, setFormData] = useState({
    medicineId: "",
    supplierId: "",
    batchNumber: "",
    expiryDate: "",
    quantity: "",
    purchasePrice: "",
  });

  // Load medicines, suppliers and existing batches.
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [medicineResponse, supplierResponse, batchResponse] =
          await Promise.all([
            api.get("/medicines"),
            api.get("/suppliers"),
            api.get("/batches"),
          ]);

        setMedicines(medicineResponse.data);
        setSuppliers(supplierResponse.data);
        setBatches(batchResponse.data);
      } catch (error) {
        console.error("Failed to load stock data:", error);
        setError("Unable to load stock data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Add a new stock batch.
  const handleAddStock = async () => {
    if (
      !formData.medicineId ||
      !formData.supplierId ||
      !formData.batchNumber.trim() ||
      !formData.expiryDate ||
      Number(formData.quantity) <= 0 ||
      formData.quantity === "" ||
      Number(formData.purchasePrice) < 0 ||
      formData.purchasePrice === ""
    ) {
      setError("Please fill all fields with valid values.");
      return;
    }

    try {
      const batchData = {
        medicine: { id: Number(formData.medicineId) },
        supplier: { id: Number(formData.supplierId) },
        batchNumber: formData.batchNumber.trim(),
        expiryDate: formData.expiryDate,
        quantity: Number(formData.quantity),
        purchasePrice: Number(formData.purchasePrice),
      };

      await api.post("/batches", batchData);

      const response = await api.get("/batches");
      setBatches(response.data);

      setFormData({
        medicineId: "",
        supplierId: "",
        batchNumber: "",
        expiryDate: "",
        quantity: "",
        purchasePrice: "",
      });

      setOpenForm(false);
      setError("");
    } catch (error) {
      console.error("Failed to add stock:", error);
      setError(
        error.response?.data?.error ||
          "Unable to add stock. Please try again."
      );
    }
  };

  // Add a new supplier.
  const handleAddSupplier = async () => {
    if (
      !supplierData.name.trim() ||
      !supplierData.contactNumber.trim() ||
      !supplierData.email.trim()
    ) {
      setSupplierError("Please fill in all supplier details.");
      return;
    }

    setSupplierLoading(true);
    setSupplierError("");

    try {
      const response = await api.post("/suppliers", {
        name: supplierData.name.trim(),
        contactNumber: supplierData.contactNumber.trim(),
        email: supplierData.email.trim(),
      });

      const supplierResponse = await api.get("/suppliers");
      setSuppliers(supplierResponse.data);

      // Automatically select the newly created supplier.
      setFormData((previous) => ({
        ...previous,
        supplierId: String(response.data.id),
      }));

      setSupplierData({
        name: "",
        contactNumber: "",
        email: "",
      });

      setOpenSupplierForm(false);
    } catch (error) {
      console.error("Failed to add supplier:", error);
      setSupplierError(
        error.response?.data?.error ||
          "Unable to add supplier. Please try again."
      );
    } finally {
      setSupplierLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Page heading */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700} color="#17324D">
            Stock In
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Record incoming medicine batches and manage stock.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setError("");
            setOpenForm(true);
          }}
        >
          Add Stock
        </Button>
      </Box>

      {/* Batch inventory */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Card
          sx={{
            borderRadius: 3,
            boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
          }}
        >
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Batch Inventory
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Medicine</TableCell>
                    <TableCell>Batch Number</TableCell>
                    <TableCell>Supplier</TableCell>
                    <TableCell>Expiry Date</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Purchase Price</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {batches.length > 0 ? (
                    batches.map((batch) => (
                      <TableRow key={batch.id}>
                        <TableCell>{batch.medicine?.name}</TableCell>
                        <TableCell>{batch.batchNumber}</TableCell>
                        <TableCell>{batch.supplier?.name}</TableCell>
                        <TableCell>{batch.expiryDate}</TableCell>
                        <TableCell>{batch.quantity}</TableCell>
                        <TableCell>₹{batch.purchasePrice}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No stock batches found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Add stock dialog */}
      <Dialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={700}>Add New Stock</DialogTitle>

        <DialogContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              mt: 1,
            }}
          >
            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            <TextField
              select
              label="Medicine"
              value={formData.medicineId}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  medicineId: e.target.value,
                })
              }
              fullWidth
              required
            >
              {medicines.map((medicine) => (
                <MenuItem key={medicine.id} value={medicine.id}>
                  {medicine.name}
                </MenuItem>
              ))}
            </TextField>

            {/* Supplier dropdown and add button */}
            <Box
              sx={{
                display: "flex",
                gap: 1,
                alignItems: "flex-start",
              }}
            >
              <TextField
                select
                label="Supplier"
                value={formData.supplierId}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    supplierId: e.target.value,
                  })
                }
                fullWidth
                required
              >
                {suppliers.map((supplier) => (
                  <MenuItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => {
                  setSupplierError("");
                  setOpenSupplierForm(true);
                }}
                sx={{ minWidth: "145px", height: 56 }}
              >
                Add Supplier
              </Button>
            </Box>

            <TextField
              label="Batch Number"
              value={formData.batchNumber}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  batchNumber: e.target.value,
                })
              }
              fullWidth
              required
            />

            <TextField
              label="Expiry Date"
              type="date"
              value={formData.expiryDate}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  expiryDate: e.target.value,
                })
              }
              inputProps={{
                min: new Date().toISOString().split("T")[0],
              }}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
              required
            />

            <TextField
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  quantity: e.target.value,
                })
              }
              inputProps={{ min: 1, step: 1 }}
              fullWidth
              required
            />

            <TextField
              label="Purchase Price (₹)"
              type="number"
              value={formData.purchasePrice}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  purchasePrice: e.target.value,
                })
              }
              inputProps={{ min: 0, step: "0.01" }}
              fullWidth
              required
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setOpenForm(false)}
            color="inherit"
          >
            Cancel
          </Button>

          <Button variant="contained" onClick={handleAddStock}>
            Save Stock
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add supplier dialog */}
      <Dialog
        open={openSupplierForm}
        onClose={() => {
          if (!supplierLoading) {
            setOpenSupplierForm(false);
          }
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle fontWeight={700}>
          Add New Supplier
        </DialogTitle>

        <DialogContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              mt: 1,
            }}
          >
            {supplierError && (
              <Alert severity="error">
                {supplierError}
              </Alert>
            )}

            <TextField
              label="Supplier Name"
              fullWidth
              required
              value={supplierData.name}
              onChange={(e) =>
                setSupplierData({
                  ...supplierData,
                  name: e.target.value,
                })
              }
            />

            <TextField
              label="Contact Number"
              fullWidth
              required
              value={supplierData.contactNumber}
              onChange={(e) =>
                setSupplierData({
                  ...supplierData,
                  contactNumber: e.target.value,
                })
              }
            />

            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              value={supplierData.email}
              onChange={(e) =>
                setSupplierData({
                  ...supplierData,
                  email: e.target.value,
                })
              }
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setOpenSupplierForm(false)}
            color="inherit"
            disabled={supplierLoading}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleAddSupplier}
            disabled={supplierLoading}
          >
            {supplierLoading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              "Save Supplier"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default StockIn;
