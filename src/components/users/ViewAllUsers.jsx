
import React from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";

import { DataGrid } from "@mui/x-data-grid";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";

import {
  getAllUsersData,
  updateUserData,
} from "../../redux/slices/authSlices";

import { ROLES } from "../../constant/roles.js";

const initialForm = {
  id: "",
  user_id: "",
  name: "",
  role: "",
  division: "all",
  department: "",
  is_active: true,
  senior_id: "",
};

const ViewAllUsers = () => {
  const dispatch = useDispatch();

  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  const [error, setError] = React.useState("");
  const [editOpen, setEditOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [seniorLoading, setSeniorLoading] = React.useState(false);
  const [seniorUsers, setSeniorUsers] = React.useState([]);

  const [form, setForm] = React.useState(initialForm);

  const isEmployee =
    String(form.role).toUpperCase() ===
    String(ROLES.EMPLOYEE).toUpperCase();

  // FETCH USERS
  const fetchUsers = React.useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await dispatch(getAllUsersData()).unwrap();

      const payload = result?.data ?? result;

      const rows = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      setUsers(
        rows.map((user) => ({
          ...user,
          id: user.id ?? user.user_id,
        }))
      );
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : err?.message || "Users fetch karte waqt error aaya."
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  React.useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // FETCH SENIOR USERS
  const fetchSeniorUsers = async () => {
    try {
      setSeniorLoading(true);

      const result = await dispatch(getAllUsersData()).unwrap();

      const payload = result?.data ?? result;

      const rows = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      const activeUsers = rows.filter((user) => {
        const role = String(user.role || "").toUpperCase();

        const active =
          user.is_active === true ||
          user.is_active === "true" ||
          user.is_active === "TRUE";

        return (
          active &&
          user.id &&
          role !== String(ROLES.ADMIN).toUpperCase()
        );
      });

      setSeniorUsers(activeUsers);
    } catch (err) {
      toast.error(
        typeof err === "string"
          ? err
          : err?.message || "Senior users load nahi ho paaye."
      );
    } finally {
      setSeniorLoading(false);
    }
  };

  // OPEN EDIT DIALOG
  const handleEdit = (user) => {
    setForm({
      id: user.id,
      user_id: user.user_id || "",
      name: user.name || "",
      role: user.role || "",
      division: user.division || "all",
      department: user.department || "",
      is_active:
        user.is_active === true ||
        user.is_active === "true" ||
        user.is_active === "TRUE",
      senior_id: user.senior_id ?? "",
    });

    setEditOpen(true);
    fetchSeniorUsers();
  };

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "role" &&
      String(value).toUpperCase() !==
        String(ROLES.EMPLOYEE).toUpperCase()
        ? { senior_id: "" }
        : {}),
    }));
  };

  // SAVE USER
  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Name required hai.");
      return;
    }

    if (!form.role) {
      toast.error("Role select karo.");
      return;
    }

    if (
      isEmployee &&
      !form.senior_id
    ) {
      toast.error("Employee ke liye Reporting Senior select karo.");
      return;
    }

    if (
      isEmployee &&
      String(form.senior_id) === String(form.id)
    ) {
      toast.error("User apna khud ka senior nahi ho sakta.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      role: form.role,
      division: form.division,
      department: form.department.trim() || null,
      is_active: form.is_active,
      senior_id: isEmployee
        ? Number(form.senior_id)
        : null,
    };

    try {
      setSaving(true);

      await dispatch(
        updateUserData({
          id: form.id,
          payload,
        })
      ).unwrap();

      toast.success("User successfully updated!");

      setEditOpen(false);
      setForm(initialForm);

      await fetchUsers();
    } catch (err) {
      toast.error(
        typeof err === "string"
          ? err
          : err?.message || "User update nahi ho paaya."
      );
    } finally {
      setSaving(false);
    }
  };

  // GRID COLUMNS
  const columns = [
    {
      field: "user_id",
      headerName: "User ID",
      minWidth: 130,
      flex: 0.8,
    },
    {
      field: "name",
      headerName: "Name",
      minWidth: 170,
      flex: 1,
    },
    {
      field: "role",
      headerName: "Role",
      minWidth: 180,
      flex: 1,
    },
    {
      field: "division",
      headerName: "Division",
      minWidth: 120,
      flex: 0.7,
      valueFormatter: (value) =>
        String(value ?? "").toUpperCase(),
    },
    {
      field: "department",
      headerName: "Department",
      minWidth: 150,
      flex: 1,
      valueGetter: (value) => value || "—",
    },
    {
      field: "senior_name",
      headerName: "Reporting Senior",
      minWidth: 170,
      flex: 1,
      valueGetter: (value, row) =>
        value || row.senior?.name || "—",
    },
    {
      field: "is_active",
      headerName: "Status",
      minWidth: 120,
      renderCell: (params) => {
        const active =
          params.value === true ||
          params.value === "true" ||
          params.value === "TRUE";

        return (
          <Chip
            size="small"
            label={active ? "Active" : "Inactive"}
            color={active ? "success" : "default"}
            variant="outlined"
          />
        );
      },
    },
    {
      field: "created_at",
      headerName: "Created At",
      minWidth: 150,
      flex: 1,
      valueFormatter: (value) =>
        value
          ? new Date(value).toLocaleDateString("en-IN")
          : "—",
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 110,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="outlined"
          startIcon={<EditIcon />}
          onClick={() => handleEdit(params.row)}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <Paper elevation={2} sx={{ p: { xs: 2, md: 3 } }}>
      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            All Users
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Total users: {users.length}
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchUsers}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* USERS GRID */}
      <Box sx={{ height: 560, width: "100%" }}>
        <DataGrid
          rows={users}
          columns={columns}
          loading={loading}
          getRowId={(row) => row.id}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: {
              paginationModel: {
                page: 0,
                pageSize: 10,
              },
            },
          }}
        />
      </Box>

      {/* EDIT DIALOG */}
      <Dialog
        open={editOpen}
        onClose={() => {
          if (!saving) setEditOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={700}>
          Edit User
        </DialogTitle>

        <DialogContent dividers>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2.5,
              pt: 1,
            }}
          >
            <TextField
              label="User ID"
              value={form.user_id}
              fullWidth
              disabled
            />

            <TextField
              label="Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              fullWidth
              required
            />

            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>

              <Select
                name="role"
                value={form.role}
                label="Role"
                onChange={handleChange}
              >
                {Object.entries(ROLES).map(([key, value]) => (
                  <MenuItem key={key} value={value}>
                    {String(value).replace(/_/g, " ")}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Division</InputLabel>

              <Select
                name="division"
                value={form.division}
                label="Division"
                onChange={handleChange}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="woven">Woven</MenuItem>
                <MenuItem value="crochet">Crochet</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Department"
              name="department"
              value={form.department}
              onChange={handleChange}
              fullWidth
            />

            {isEmployee && (
              <FormControl fullWidth>
                <InputLabel>Reporting Senior</InputLabel>

                <Select
                  name="senior_id"
                  value={form.senior_id}
                  label="Reporting Senior"
                  onChange={handleChange}
                  disabled={seniorLoading}
                >
                  {seniorUsers
                    .filter(
                      (user) =>
                        String(user.id) !== String(form.id)
                    )
                    .map((user) => (
                      <MenuItem
                        key={user.id}
                        value={String(user.id)}
                      >
                        {user.name} ({user.user_id})
                      </MenuItem>
                    ))}
                </Select>

                {seniorLoading && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Loading reporting seniors...
                  </Typography>
                )}

                {!seniorLoading &&
                  seniorUsers.filter(
                    (user) =>
                      String(user.id) !== String(form.id)
                  ).length === 0 && (
                    <Alert severity="warning" sx={{ mt: 1 }}>
                      No active non-admin users available.
                    </Alert>
                  )}
              </FormControl>
            )}

            <FormControlLabel
              control={
                <Switch
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_active: e.target.checked,
                    }))
                  }
                  color="success"
                />
              }
              label={
                form.is_active
                  ? "Active User"
                  : "Inactive User"
              }
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setEditOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving || seniorLoading}
          >
            {saving ? (
              <>
                <CircularProgress
                  size={18}
                  color="inherit"
                  sx={{ mr: 1 }}
                />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ViewAllUsers;
