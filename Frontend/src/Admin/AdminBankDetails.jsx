import { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Paper,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const AdminBankDetails = () => {
  const [banks, setBanks] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState(null);

  useEffect(() => {
    fetchBanks();
  }, []);

  const fetchBanks = async () => {
    try {
      const res = await axios.get("/admin/banks");
      setBanks(res.data);
    } catch (err) {
      console.error("Error fetching banks:", err);
    }
  };

  const handleStatusChange = async (id, status) => {
    await axios.put(`/admin/banks/${id}/status`, { status });
    fetchBanks();
  };

  const deleteBank = async (id) => {
    if (!window.confirm("Are you sure you want to delete this?")) return;
    await axios.delete(`/admin/banks/${id}`);
    fetchBanks();
  };

  const handleEditOpen = (bank) => {
    setSelectedBank({ ...bank });
    setEditOpen(true);
  };

  const handleEditClose = () => {
    setSelectedBank(null);
    setEditOpen(false);
  };

  const handleEditSave = async () => {
    await axios.put(`/admin/banks/${selectedBank._id}`, selectedBank);
    fetchBanks();
    handleEditClose();
  };

  const handleEditChange = (e) => {
    setSelectedBank({ ...selectedBank, [e.target.name]: e.target.value });
  };

  return (
    <Box sx={{ padding: 2, overflowX: "auto" }}>
      <Helmet><title>All Users Bank Details | ROYAL GOLDIND</title></Helmet>
      <Typography variant="h4" gutterBottom color="primary">
        All Users Bank Details
      </Typography>

      <TableContainer component={Paper} sx={{ width: '1040px', overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>User Name</TableCell>
              <TableCell>User Email</TableCell>
              <TableCell>Bank Holder Name</TableCell>
              <TableCell>Bank</TableCell>
              <TableCell>IFSC</TableCell>
              <TableCell>A/C No.</TableCell>
              <TableCell>PAN</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Edit</TableCell>
              <TableCell>Delete</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {banks.map((b, idx) => (
              <TableRow key={b._id}>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{idx + 1}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {b.userId?.fullName || "-"}
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {b.userId?.username || "-"}
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {b.holderName}
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {b.bankName}
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>{b.ifsc}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>{b.accountNumber}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>{b.panNumber}</TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  <FormControl fullWidth size="small">
                    <Select
                      value={b.status || "Pending"}
                      onChange={(e) => handleStatusChange(b._id, e.target.value)}
                    >
                      <MenuItem value="Pending">Pending</MenuItem>
                      <MenuItem value="Approved">Approved</MenuItem>
                      <MenuItem value="Rejected">Rejected</MenuItem>
                    </Select>
                  </FormControl>
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  {new Date(b.createdAt).toLocaleString()}
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    size="small"
                    onClick={() => handleEditOpen(b)}
                  >
                    <EditIcon fontSize="small" />
                  </Button>
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    onClick={() => deleteBank(b._id)}
                  >
                    <DeleteIcon fontSize="small" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>


      {/* Edit Modal */}
      <Dialog open={editOpen} onClose={handleEditClose} fullWidth maxWidth="md">
        <DialogTitle>Edit Bank Details</DialogTitle>
        <DialogContent>
          {selectedBank && (
            <Stack spacing={2} mt={1}>
              <TextField
                label="Bank Holder Name"
                name="holderName"
                value={selectedBank.holderName}
                onChange={handleEditChange}
                fullWidth
              />

              <TextField
                label="Bank Name"
                name="bankName"
                value={selectedBank.bankName}
                onChange={handleEditChange}
                fullWidth
              />

              <TextField
                label="IFSC"
                name="ifsc"
                value={selectedBank.ifsc}
                onChange={handleEditChange}
                fullWidth
              />

              <TextField
                label="Account Number"
                name="accountNumber"
                value={selectedBank.accountNumber}
                onChange={handleEditChange}
                fullWidth
              />

              <TextField
                label="PAN Number"
                name="panNumber"
                value={selectedBank.panNumber}
                onChange={handleEditChange}
                fullWidth
              />
            </Stack>
          )}
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={handleEditClose}>
            Close
          </Button>
          <Button variant="contained" onClick={handleEditSave}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminBankDetails;
