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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";

function Medicines() {
  const [medicines, setMedicines] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [deleteMedicineId, setDeleteMedicineId] = useState(null);

    const [formData, setFormData] = useState({
    name: "",
    manufacturer: "",
    unit: "",
    unitPrice: "",
    lowStockThreshold: 10,
    });

    const [editMode, setEditMode] = useState(false);
    const [selectedMedicineId, setSelectedMedicineId] = useState(null);

    useEffect(() => {
    const fetchMedicines = async () => {
        try {
        const response = await api.get("/medicines");
        setMedicines(response.data);
        } catch (error) {
        console.error("Failed to fetch medicines:", error);
        setError("Unable to load medicines. Please try again.");
        } finally {
        setLoading(false);
        }
    };

    fetchMedicines();
    }, []);

    const filteredMedicines = medicines.filter((medicine) =>
    medicine.name.toLowerCase().includes(search.toLowerCase())
    );
    const handleAddMedicine = async () => {
    try {
        const medicineData = {
        ...formData,
        unitPrice: Number(formData.unitPrice),
        lowStockThreshold: Number(formData.lowStockThreshold),
        };

        await api.post("/medicines", medicineData);

        const response = await api.get("/medicines");
        setMedicines(response.data);

        setFormData({
        name: "",
        manufacturer: "",
        unit: "",
        unitPrice: "",
        lowStockThreshold: 10,
        });

        setOpenForm(false);
        setError("");
    } catch (error) {
        console.error("Failed to add medicine:", error);
        setError(
        error.response?.data?.error || "Unable to add medicine. Please try again."
        );
    }
    };
    const handleEditClick = (medicine) => {
    setEditMode(true);
    setSelectedMedicineId(medicine.id);

    setFormData({
        name: medicine.name,
        manufacturer: medicine.manufacturer,
        unit: medicine.unit,
        unitPrice: medicine.unitPrice,
        lowStockThreshold: medicine.lowStockThreshold,
    });

    setOpenForm(true);
    };
    const handleUpdateMedicine = async () => {
    try {
        const medicineData = {
        ...formData,
        unitPrice: Number(formData.unitPrice),
        lowStockThreshold: Number(formData.lowStockThreshold),
        };

        await api.put(`/medicines/${selectedMedicineId}`, medicineData);

        const response = await api.get("/medicines");
        setMedicines(response.data);

        setOpenForm(false);
        setEditMode(false);
        setSelectedMedicineId(null);
        setError("");
    } catch (error) {
        console.error("Failed to update medicine:", error);
        setError(
        error.response?.data?.error || "Unable to update medicine. Please try again."
        );
    }
    };
    const handleDeleteMedicine = async () => {
    try {
        await api.delete(`/medicines/${deleteMedicineId}`);

        const response = await api.get("/medicines");
        setMedicines(response.data);

        setDeleteMedicineId(null);
        setError("");
    } catch (error) {
        console.error("Failed to delete medicine:", error);
        setError(
        error.response?.data?.error || "Unable to delete medicine. Please try again."
        );
        setDeleteMedicineId(null);
    }
    };
  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      <Typography variant="h4" fontWeight="bold" color="#17324D">
        Medicines
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Manage your medical store inventory.
      </Typography>

      <Card
        elevation={0}
        sx={{
          border: "1px solid #E1EAF2",
          borderRadius: 3,
        }}
      >
        <CardContent>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <TextField
              size="small"
              placeholder="Search medicines..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: "gray" }} />,
              }}
              sx={{ width: { xs: "100%", sm: 320 } }}
            />

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenForm(true)}
            >
              Add Medicine
            </Button>
          </Box>
              {loading && (
                <Box display="flex" justifyContent="center" p={4}>
                    <CircularProgress />
                </Box>
                )}

                {error && <Alert severity="error">{error}</Alert>}

          <TableContainer sx={{ mt: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F5F9FC" }}>
                  <TableCell><strong>Medicine</strong></TableCell>
                  <TableCell><strong>Manufacturer</strong></TableCell>
                  <TableCell><strong>Unit</strong></TableCell>
                  <TableCell align="right"><strong>Unit Price</strong></TableCell>
                  <TableCell align="right"><strong>Low Stock Threshold</strong></TableCell>
                  <TableCell align="center"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredMedicines.map((medicine) => (
                  <TableRow key={medicine.id}>
                    <TableCell>{medicine.name}</TableCell>
                    <TableCell>{medicine.manufacturer}</TableCell>
                    <TableCell>{medicine.unit}</TableCell>
                    <TableCell align="right">
                      ₹{Number(medicine.unitPrice).toFixed(2)}
                    </TableCell>
                    <TableCell align="right">
                      {medicine.lowStockThreshold}
                    </TableCell>
                    <TableCell align="center">
                <Box display="flex" justifyContent="center" gap={1}>
                    <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleEditClick(medicine)}
                    >
                    Edit
                    </Button>

                    <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => setDeleteMedicineId(medicine.id)}
                    >
                    Delete
                    </Button>
                </Box>
                </TableCell>
                  </TableRow>
                ))}

                {!loading && !error && filteredMedicines.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No medicines found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
        <Dialog
            open={openForm}
            onClose={() => setOpenForm(false)}
            fullWidth
            maxWidth="sm"
            >
            <DialogTitle>{editMode ? "Edit Medicine" : "Add New Medicine"}
            </DialogTitle>

            <DialogContent>
                <TextField
                fullWidth
                label="Medicine Name"
                margin="normal"
                value={formData.name}
                onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                }
                />

                <TextField
                fullWidth
                label="Manufacturer"
                margin="normal"
                value={formData.manufacturer}
                onChange={(e) =>
                    setFormData({ ...formData, manufacturer: e.target.value })
                }
                />

                <TextField
                fullWidth
                label="Unit (e.g. tablet, bottle)"
                margin="normal"
                value={formData.unit}
                onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                }
                />

                <TextField
                fullWidth
                label="Unit Price (₹)"
                type="number"
                margin="normal"
                value={formData.unitPrice}
                onChange={(e) =>
                    setFormData({ ...formData, unitPrice: e.target.value })
                }
                />

                <TextField
                    fullWidth
                    label="Low Stock Threshold"
                    type="number"
                    margin="normal"
                    value={formData.lowStockThreshold}
                    onChange={(e) =>
                        setFormData({
                        ...formData,
                        lowStockThreshold: e.target.value,
                        })
                    }
                    />
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button onClick={() => setOpenForm(false)} color="inherit">
                Cancel
                </Button>

                <Button
                variant="contained"
                onClick={editMode ? handleUpdateMedicine : handleAddMedicine}
                >
                {editMode ? "Update Medicine" : "Save Medicine"}
                </Button>
            </DialogActions>
        </Dialog>
        <Dialog
        open={deleteMedicineId !== null}
        onClose={() => setDeleteMedicineId(null)}
        >
        <DialogTitle>Delete Medicine?</DialogTitle>

        <DialogContent>
            Are you sure you want to delete this medicine?
            This action cannot be undone.
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
            <Button
            color="inherit"
            onClick={() => setDeleteMedicineId(null)}
            >
            Cancel
            </Button>

            <Button
            color="error"
            variant="contained"
            onClick={handleDeleteMedicine}
            >
            Delete
            </Button>
        </DialogActions>
        </Dialog>
      </Card>
    </Box>
  );
}

export default Medicines;
