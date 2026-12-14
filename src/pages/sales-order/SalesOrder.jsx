import { useEffect, useMemo, useState, useCallback } from "react";

import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  Card,
  CardContent,
  Stack,
  Autocomplete,
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import RefreshIcon from "@mui/icons-material/Refresh";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import SalesOrderPrint from "../../components/salesOrder/salesorder-print/SalesOrderPrint";
import "../../components/salesOrder/salesorder-print/SalesOrderPrint.css";

import SalesOrderTable from "../../components/salesOrder/SalesOrderTable";
import SalesOrderCards from "../../components/salesOrder/SalesOrderCards";
import EditSalesOrderDialog from "../../components/salesOrder/EditSalesOrderDialog";

import { useDispatch, useSelector } from "react-redux";
import { fetchSalesOrders } from "../../redux/slices/salesOrderSlice";
import { salesOrderColumns } from "../../constant/printColumns/salesPrintColumns";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getResponseRows = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (Array.isArray(response?.data?.orders)) {
    return response.data.orders;
  }

  if (Array.isArray(response?.orders)) {
    return response.orders;
  }

  return [];
};

const getResponseSummary = (response, rows) => {
  const summary =
    response?.summary ||
    response?.data?.summary ||
    response?.data?.data?.summary ||
    {};

  const firstRow = rows[0] || {};

  return {
    totalPendingOrders: Number(
      summary.total_pending_orders ??
        response?.total_pending_orders ??
        response?.data?.total_pending_orders ??
        firstRow.total_pending_orders ??
        0,
    ),

    completedOrders: Number(
      summary.completed_orders ??
        response?.completed_orders ??
        response?.data?.completed_orders ??
        firstRow.completed_orders ??
        0,
    ),
  };
};

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

const SalesOrder = () => {
  const dispatch = useDispatch();

  const { loading, salesOrders: salesOrdersResponse } = useSelector(
    (state) => state.salesOrder,
  );

  const role = useSelector((state) => state.auth?.user?.user?.role);

  // --------------------------------------------------
  // RESPONSE DATA
  // --------------------------------------------------

  const salesOrders = useMemo(
    () => getResponseRows(salesOrdersResponse),
    [salesOrdersResponse],
  );

  const backendSummary = useMemo(
    () => getResponseSummary(salesOrdersResponse, salesOrders),
    [salesOrdersResponse, salesOrders],
  );

  // --------------------------------------------------
  // FILTER STATES
  // --------------------------------------------------

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(getTodayDate());

  const [division, setDivision] = useState("ALL");
  const [customer, setCustomer] = useState("ALL");

  // Applied filters are separate from input filters
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: "",
    endDate: getTodayDate(),
    division: "ALL",
    customer: "ALL",
  });

  // Client-side filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [rateAdjustmentFilter, setRateAdjustmentFilter] = useState("ALL");
  const isJuniorMerchandiser =
    String(role || "")
      .trim()
      .toLowerCase() === "juniormerchandiser";

  // View
  const [isTable, setTable] = useState(true);

  // Edit
  const [editOpen, setEditOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // --------------------------------------------------
  // FETCH SALES ORDERS
  // --------------------------------------------------

  const loadSalesOrders = useCallback(
    (filters = appliedFilters) => {
      dispatch(
        fetchSalesOrders({
          startDate: filters.startDate || "",
          endDate: filters.endDate || getTodayDate(),
          division: filters.division || "ALL",
          customer: filters.customer || "ALL",
        }),
      );
    },
    [dispatch, appliedFilters],
  );

  useEffect(() => {
    loadSalesOrders(appliedFilters);
  }, []);

  // --------------------------------------------------
  // APPLY FILTERS
  // --------------------------------------------------

  const handleApplyFilters = () => {
    const filters = {
      startDate,
      endDate: endDate || getTodayDate(),
      division,
      customer,
    };

    setAppliedFilters(filters);
    loadSalesOrders(filters);
  };

  // --------------------------------------------------
  // RESET FILTERS
  // --------------------------------------------------

  const handleResetFilters = () => {
    const filters = {
      startDate: "",
      endDate: getTodayDate(),
      division: "ALL",
      customer: "ALL",
    };

    setStartDate("");
    setEndDate(filters.endDate);
    setDivision("ALL");
    setCustomer("ALL");

    setSearch("");
    setStatus("All");

    setAppliedFilters(filters);
    loadSalesOrders(filters);
  };

  // --------------------------------------------------
  // REFRESH
  // --------------------------------------------------

  const handleRefresh = useCallback(() => {
    loadSalesOrders(appliedFilters);
  }, [loadSalesOrders, appliedFilters]);

  // --------------------------------------------------
  // CUSTOMERS
  // --------------------------------------------------

  const customers = useMemo(() => {
    const customerSet = new Set();

    salesOrders.forEach((item) => {
      const name = String(item?.customer || "").trim();

      if (name) {
        customerSet.add(name);
      }
    });

    return ["ALL", ...Array.from(customerSet).sort()];
  }, [salesOrders]);

  // --------------------------------------------------
  // KPI
  // --------------------------------------------------

  const summary = useMemo(() => {
    const pending = backendSummary.totalPendingOrders;
    const completed = backendSummary.completedOrders;

    return {
      total: pending + completed,
      pending,
      completed,
    };
  }, [backendSummary]);

  // --------------------------------------------------
  // CLIENT SIDE SEARCH AND STATUS FILTER
  // --------------------------------------------------

  const filteredRows = useMemo(() => {
    const normalizedSearch = String(search || "")
      .trim()
      .toLowerCase();

    return salesOrders.filter((row) => {
      const searchableFields = [
        row.so_no,
        row.customer,
        row.product_name,
        row.skucode,
        row.order_received_by,
        row.route,
      ];

      const matchesSearch =
        !normalizedSearch ||
        searchableFields.some((field) =>
          String(field || "")
            .trim()
            .toLowerCase()
            .includes(normalizedSearch),
        );

      if (!matchesSearch) return false;

      const isRateAdjusted =
        row.is_rate_adjusted === true ||
        ["true", "1", "yes"].includes(
          String(row.is_rate_adjusted ?? "")
            .trim()
            .toLowerCase(),
        );

      if (
        isJuniorMerchandiser &&
        rateAdjustmentFilter === "ADJUSTED" &&
        !isRateAdjusted
      ) {
        return false;
      }

      if (
        isJuniorMerchandiser &&
        rateAdjustmentFilter === "NOT_ADJUSTED" &&
        isRateAdjusted
      ) {
        return false;
      }
      // Completion based on dispatched quantity
      const orderedQty = Number(row.so_qty_in_meter || 0);
      const dispatchedQty = Number(row.dispatched_qty || 0);

      const isCompleted = dispatchedQty >= orderedQty;

      if (status === "Completed" && !isCompleted) return false;

      if (status === "Pending" && isCompleted) return false;

      return true;
    });
  }, [salesOrders, search, status, isJuniorMerchandiser, rateAdjustmentFilter]);

  // --------------------------------------------------
  // EDIT
  // --------------------------------------------------

  const handleEdit = useCallback((row) => {
    setSelectedOrder(row);
    setEditOpen(true);
  }, []);

  const handleEditClose = useCallback(() => {
    setEditOpen(false);
    setSelectedOrder(null);
  }, []);

  const handleEditSuccess = useCallback(() => {
    setEditOpen(false);
    setSelectedOrder(null);

    loadSalesOrders(appliedFilters);
  }, [loadSalesOrders, appliedFilters]);

  // --------------------------------------------------
  // PRINT
  // --------------------------------------------------

  const handlePrint = useCallback(() => {
    window.print();
  }, []);


  const canEdit = useMemo(()=>{
    const roleLower = String(role || "").trim().toLowerCase();
    return roleLower === "supervisor" || roleLower === "juniormerchandiser";
  }, [role]);
  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        bgcolor: "#f5f7fb",
        minHeight: "100vh",
      }}
    >
      {/* HEADER */}

      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Sales Orders
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Manage and track all sales orders
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<PrintIcon />}
            onClick={handlePrint}
          >
            Print
          </Button>
        </Stack>
      </Stack>

      {/* KPI CARDS */}

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Total Orders
                  </Typography>

                  <Typography variant="h4" fontWeight={700}>
                    {summary.total}
                  </Typography>
                </Box>

                <ShoppingCartIcon />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Pending Orders
                  </Typography>

                  <Typography variant="h4" fontWeight={700}>
                    {summary.pending}
                  </Typography>
                </Box>

                <PendingActionsIcon />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Completed Orders
                  </Typography>

                  <Typography variant="h4" fontWeight={700}>
                    {summary.completed}
                  </Typography>
                </Box>

                <CheckCircleIcon />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* SERVER SIDE FILTERS */}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Order Filters
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Start Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              size="small"
              type="date"
              label="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Division"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              <MenuItem value="ALL">All Divisions</MenuItem>
              <MenuItem value="WOVEN">WOVEN</MenuItem>
              <MenuItem value="CROCHET">CROCHET</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              size="small"
              options={customers}
              value={customer}
              onChange={(_, value) => setCustomer(value || "ALL")}
              renderInput={(params) => (
                <TextField {...params} label="Customer" />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Stack direction="row" spacing={1}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleApplyFilters}
                disabled={loading}
              >
                Apply
              </Button>

              <Button
                fullWidth
                variant="outlined"
                onClick={handleResetFilters}
                disabled={loading}
              >
                Reset
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* CLIENT SIDE FILTERS */}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Search & View
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={5}>
            <TextField
              fullWidth
              size="small"
              label="Search SO / Customer / Product / SKU"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="All">All Status</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </TextField>
          </Grid>
          {isJuniorMerchandiser && (
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Rate Adjustment"
                value={rateAdjustmentFilter}
                onChange={(e) => setRateAdjustmentFilter(e.target.value)}
              >
                <MenuItem value="ALL">All</MenuItem>
                <MenuItem value="ADJUSTED">Rate Adjusted</MenuItem>
                <MenuItem value="NOT_ADJUSTED">Not Adjusted</MenuItem>
              </TextField>
            </Grid>
          )}
          <Grid item xs={12} sm={6} md={2}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setTable((prev) => !prev)}
            >
              {isTable ? "Cards View" : "Table View"}
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="center"
            >
              Showing {filteredRows.length} rows
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* RESULTS */}

      <Box
        className="sales-order-print-area"
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        {isTable ? (
          <SalesOrderTable rows={filteredRows} loading={loading} />
        ) : (
          <SalesOrderCards
            rows={filteredRows}
            loading={loading}
            onEdit={handleEdit}
          />
        )}
      </Box>

      {/* PRINT */}

      <Box className="sales-order-print-only">
        <SalesOrderPrint
          title="SALES ORDER REPORT"
          rows={filteredRows}
          columns={salesOrderColumns}
        />
      </Box>

      {/* EDIT */}

      {canEdit && (
      
          <EditSalesOrderDialog
            open={editOpen}
            row={selectedOrder}
            onClose={handleEditClose}
            onSuccess={handleEditSuccess}
          />
        )}
    </Box>
  );
};

export default SalesOrder;
