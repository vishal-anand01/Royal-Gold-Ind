import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // use autoTable(doc, optsions)
import { useTheme } from "@mui/material/styles";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Chip,
  Stack,
  Button,
  Typography,
  TextField,
} from "@mui/material";
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const theme = useTheme();

  // Pagination + Sorting
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: "createdAt", direction: "desc" });

  // fetch users from backend
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      // expecting backend to return { users: [...], total: n } or array
      const { data } = await axios.get("/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // handle if backend returns array directly
      const incoming = Array.isArray(data) ? data : data.users ?? data;
      setUsers(incoming || []);
      // reset page if empty
      if ((incoming || []).length && page === 1) {
        // nothing
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    // cleanup preview url when component unmount
    return () => {
      if (previewImage && typeof previewImage === "object") URL.revokeObjectURL(previewImage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Export ----------
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      users.map((u) => ({
        userId: u.userId,
        fullName: u.fullName,
        email: u.username,
        contactNumber: u.contactNumber,
        country: u.country,
        role: u.role,
        referralId: u.referralId,
        createdAt: u.createdAt,
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([excelBuffer], { type: "application/octet-stream" }), "users.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("User List", 14, 16);
    const head = [["User ID", "Full Name", "Email", "Contact", "Country", "Role", "Referral ID"]];
    const body = users.map((u) => [
      u.userId ?? "",
      u.fullName ?? "",
      u.username ?? "",
      u.contactNumber ?? "",
      u.country ?? "",
      u.role ?? "",
      u.referralId ?? "",
    ]);
    autoTable(doc, {
      startY: 22,
      head,
      body,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [25, 118, 210] }, // blue header
      theme: "striped",
      margin: { left: 8, right: 8 },
    });
    doc.save("users.pdf");
  };

  // ---------- Sorting ----------
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
    setSortConfig({ key, direction });
    setPage(1);
  };

  const compare = (a, b, key) => {
    const va = a?.[key];
    const vb = b?.[key];

    // date handling
    if (key === "createdAt") {
      const da = va ? new Date(va) : new Date(0);
      const db = vb ? new Date(vb) : new Date(0);
      return da - db;
    }

    // fallback string compare
    const sa = va === undefined || va === null ? "" : String(va).toLowerCase();
    const sb = vb === undefined || vb === null ? "" : String(vb).toLowerCase();
    if (sa < sb) return -1;
    if (sa > sb) return 1;
    return 0;
  };

  const sortedUsers = [...users].sort((a, b) => {
    const res = compare(a, b, sortConfig.key);
    return sortConfig.direction === "asc" ? res : -res;
  });

  // ---------- Search ----------
  const filteredUsers = sortedUsers.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.fullName ?? "").toString().toLowerCase().includes(q) ||
      (u.username ?? "").toString().toLowerCase().includes(q) ||
      (u.contactNumber ?? "").toString().toLowerCase().includes(q) ||
      (u.country ?? "").toString().toLowerCase().includes(q) ||
      (u.role ?? "").toString().toLowerCase().includes(q) ||
      (u.referralId ?? "").toString().toLowerCase().includes(q)
    );
  });

  // ---------- Pagination ----------
  const totalRecords = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const paginatedUsers = filteredUsers.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));

  // ---------- Delete ----------
  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      await fetchUsers();
      // reset page if current page now empty
      setPage(1);
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Delete failed. Check console.");
    }
  };

  // ---------- Edit / Update ----------
  const openEditModal = (u) => {
    // clone object so editing doesn't mutate table directly
    setSelectedUser({ ...u });
    setPreviewImage(null);
    // center modal by applying classes (handled in markup)
  };

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPreviewImage(f);
    setSelectedUser((s) => ({ ...s, profileImage: f })); // store File
  };

  const handleUpdate = async () => {
    if (!selectedUser) return;
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      // append all editable fields
      formData.append("fullName", selectedUser.fullName ?? "");
      formData.append("username", selectedUser.username ?? "");
      formData.append("contactNumber", selectedUser.contactNumber ?? "");
      formData.append("country", selectedUser.country ?? "");
      formData.append("role", selectedUser.role ?? "");
      formData.append("referralId", selectedUser.referralId ?? "");
      // if profileImage is File object append it
      if (selectedUser.profileImage && selectedUser.profileImage instanceof File) {
        formData.append("profileImage", selectedUser.profileImage);
      }

      await axios.put(`/users/${selectedUser._id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // close and refresh
      setSelectedUser(null);
      setPreviewImage(null);
      await fetchUsers();
    } catch (err) {
      console.error("Error updating user:", err);
      alert("Update failed. See console.");
    }
  };

  // ---------- Helper render sort arrow ----------
  const renderSortArrow = (key) => {
    if (sortConfig.key !== key) return "⬍";
    return sortConfig.direction === "asc" ? "▲" : "▼";
  };

  return (
    <div className="container mt-4">
       <Helmet><title>All Users | ROYAL GOLDIND</title></Helmet>
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap">
        <h3 className="mb-0">👥 All Users</h3>
      </div>

      <div className="table-responsive shadow-sm rounded" style={{ maxHeight: "64vh", overflowY: "auto" }}>
        {/* Top Controls */}


        <div className="d-flex flex-wrap gap-2 align-items-center mt-2 mb-2">
          <TextField
            size="small"
            variant="outlined"
            placeholder="🔍 Search name / email / role..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            sx={{
              width: 300,
              input: {
                color: theme.palette.text.primary,
                "&::placeholder": {
                  color: theme.palette.text.secondary,
                  opacity: 1,
                },
              },
              backgroundColor: theme.palette.background.paper,
            }}
          />

          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              color="success"
              size="small"
              startIcon={<FileDownloadIcon />}
              onClick={exportToExcel}
              sx={{ height: '40px' }}  // Match TextField's approximate small size
            >
              Export Excel
            </Button>

            <Button
              variant="contained"
              color="error"
              size="small"
              startIcon={<PictureAsPdfIcon />}
              onClick={exportToPDF}
              sx={{ height: '40px' }}  // Same height for consistency
            >
              Export PDF
            </Button>
          </Stack>
        </div>


        {/* Table */}
        <TableContainer component={Paper} style={{ width: "1050px" }}>
          <Table>
            <TableHead style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
            }}>
              <TableRow>
                <TableCell >Profile</TableCell>
                <TableCell sx={{ cursor: "pointer", whiteSpace: "nowrap" }} onClick={() => handleSort("userId")}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography>User ID</Typography>
                    <Typography variant="caption">{renderSortArrow("userId")}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ cursor: "pointer", whiteSpace: "nowrap" }} onClick={() => handleSort("fullName")}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography>Full Name</Typography>
                    <Typography variant="caption">{renderSortArrow("fullName")}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ cursor: "pointer", whiteSpace: "nowrap" }} onClick={() => handleSort("username")}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography>Email</Typography>
                    <Typography variant="caption">{renderSortArrow("username")}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ cursor: "pointer", minWidth: 120, whiteSpace: "nowrap" }} onClick={() => handleSort("contactNumber")}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography>Contact</Typography>
                    <Typography variant="caption">{renderSortArrow("contactNumber")}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ cursor: "pointer", whiteSpace: "nowrap" }} onClick={() => handleSort("country")}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography>Country</Typography>
                    <Typography variant="caption">{renderSortArrow("country")}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ cursor: "pointer", minWidth: 90, whiteSpace: "nowrap" }} onClick={() => handleSort("role")}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography>Role</Typography>
                    <Typography variant="caption">{renderSortArrow("role")}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ cursor: "pointer", whiteSpace: "nowrap" }} onClick={() => handleSort("createdAt")}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography>Created At</Typography>
                    <Typography variant="caption">{renderSortArrow("createdAt")}</Typography>
                  </Stack>
                </TableCell>
                <TableCell sx={{ minWidth: 140 }}>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell>
                      {u.profileImage ? (
                        <Avatar
                          src={
                            typeof u.profileImage === "string" && !u.profileImage.startsWith("http")
                              ? `/uploads/${u.profileImage}`
                              : u.profileImage || "https://via.placeholder.com/40"
                          }
                          sx={{ width: 44, height: 44 }}
                        />
                      ) : (
                        <Avatar sx={{ bgcolor: theme.palette.grey[500], width: 44, height: 44 }} />
                      )}
                    </TableCell>

                    <TableCell>{u.userId}</TableCell>
                    <TableCell>{u.fullName}</TableCell>
                    <TableCell sx={{ wordBreak: "break-word", maxWidth: 200 }}>{u.username}</TableCell>
                    <TableCell>{u.contactNumber}</TableCell>
                    <TableCell>{u.country}</TableCell>
                    <TableCell>
                      <Chip label={u.role} color={u.role === "admin" ? "primary" : "success"} size="small" />
                    </TableCell>
                   
                    <TableCell>{u.createdAt ? new Date(u.createdAt).toLocaleString("en-IN") : "-"}</TableCell>

                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Button variant="outlined" color="warning" size="small" onClick={() => openEditModal(u)}>
                          Edit
                        </Button>
                        <Button variant="outlined" color="error" size="small" onClick={() => handleDelete(u._id)}>
                          Delete
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </div>

      {/* Pagination & Info */}
      <div className="d-flex justify-content-between align-items-center mt-2">
        <div>
          Showing{" "}
          {totalRecords === 0 ? 0 : (page - 1) * rowsPerPage + 1} -{" "}
          {Math.min(page * rowsPerPage, totalRecords)} of {totalRecords}
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: 90 }}
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(1);
            }}
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>

          <button className="btn btn-sm btn-outline-secondary" onClick={goPrev} disabled={page <= 1}>
            Prev
          </button>
          <span style={{ minWidth: 36, textAlign: "center" }}>{page}</span>
          <button className="btn btn-sm btn-outline-secondary" onClick={goNext} disabled={page >= totalPages}>
            Next
          </button>
        </div>
      </div>

      {/* Edit Modal (centered) */}
      {selectedUser && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{
            background: "rgba(0,0,0,0.4)",
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 1300,  // High enough to go above header & other content
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" role="document" style={{ zIndex: 1400 }}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit User</h5>
                <button type="button" className="btn-close" aria-label="Close" onClick={() => setSelectedUser(null)} />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-3 text-center">
                    <img
                      src={
                        previewImage
                          ? URL.createObjectURL(previewImage)
                          : typeof selectedUser.profileImage === "string" && !selectedUser.profileImage.startsWith("http")
                            ? `/uploads/${selectedUser.profileImage}`
                            : selectedUser.profileImage || "https://via.placeholder.com/100"
                      }
                      alt="profile"
                      className="rounded-circle mb-2"
                      width="100"
                      height="100"
                      style={{ objectFit: "cover" }}
                    />
                    <input type="file" className="form-control form-control-sm" onChange={onFileChange} />
                  </div>


                  <div className="col-md-9">

                    <div className="mb-2">
                      <label className="form-label small">User ID</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedUser.userId ?? ""}
                        disabled // 👈 Make it readonly
                      />
                    </div>


                    <div className="mb-2">
                      <label className="form-label small">Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedUser.fullName ?? ""}
                        onChange={(e) => setSelectedUser({ ...selectedUser, fullName: e.target.value })}
                      />
                    </div>

                    <div className="mb-2">
                      <label className="form-label small">Email (Username)</label>
                      <input
                        type="email"
                        className="form-control"
                        value={selectedUser.username ?? ""}
                        onChange={(e) => setSelectedUser({ ...selectedUser, username: e.target.value })}
                      />
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-2">
                        <label className="form-label small">Contact Number</label>
                        <input
                          type="text"
                          className="form-control"
                          value={selectedUser.contactNumber ?? ""}
                          onChange={(e) => setSelectedUser({ ...selectedUser, contactNumber: e.target.value })}
                        />
                      </div>

                      <div className="col-md-6 mb-2">
                        <label className="form-label small">Country</label>
                        <input
                          type="text"
                          className="form-control"
                          value={selectedUser.country ?? ""}
                          onChange={(e) => setSelectedUser({ ...selectedUser, country: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-2">
                        <label className="form-label small">Role</label>
                        <input
                          type="text"
                          className="form-control"
                          value={selectedUser.role ?? ""}
                          onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value })}
                        />
                      </div>

                      <div className="col-md-6 mb-2">
                        <label className="form-label small">Referral ID</label>
                        <input
                          type="text"
                          className="form-control"
                          value={selectedUser.referralId ?? ""}
                          onChange={(e) => setSelectedUser({ ...selectedUser, referralId: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedUser(null)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={handleUpdate}>
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
