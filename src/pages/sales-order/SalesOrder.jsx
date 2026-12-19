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
  Pagination,
} from "@mui/material";

// --------------------------------------------------
// ICONS
// --------------------------------------------------

import PrintIcon from "@mui/icons-material/Print";
import RefreshIcon from "@mui/icons-material/Refresh";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

// --------------------------------------------------
// COMPONENTS
// --------------------------------------------------

import SalesOrderPrint from "../../components/salesOrder/salesorder-print/SalesOrderPrint";
import "../../components/salesOrder/salesorder-print/SalesOrderPrint.css";

import SalesOrderTable from "../../components/salesOrder/SalesOrderTable";
import SalesOrderCards from "../../components/salesOrder/SalesOrderCards";
import EditSalesOrderDialog from "../../components/salesOrder/EditSalesOrderDialog";

// --------------------------------------------------
// REDUX
// --------------------------------------------------

import { useDispatch, useSelector } from "react-redux";
import { fetchSalesOrders } from "../../redux/slices/salesOrderSlice";

import { salesOrderColumns } from "../../constant/printColumns/salesPrintColumns";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

// Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Extract rows from API response
const getResponseRows = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.rows)) return response.rows;

  if (Array.isArray(response?.data?.rows)) {
    return response.data.rows;
  }

  if (Array.isArray(response?.data?.data?.rows)) {
    return response.data.data.rows;
  }

  return [];
};

// Extract pagination details from API response
const getResponsePagination = (response) => {
  return (
    response?.pagination ||
    response?.data?.pagination ||
    response?.data?.data?.pagination || {
      totalOrders: 0,
      currentPage: 1,
      totalPages: 0,
      limit: 50,
    }
  );
};

// Extract summary details from API response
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
// MAIN COMPONENT
// --------------------------------------------------

const SalesOrder = () => {
  const dispatch = useDispatch();

  // --------------------------------------------------
  // REDUX STATE
  // --------------------------------------------------

  const { loading, salesOrders: salesOrdersResponse } = useSelector(
    (state) => state.salesOrder,
  );

  const role = useSelector((state) => state.auth?.user?.user?.role);

  // --------------------------------------------------
  // API RESPONSE DATA
  // --------------------------------------------------

  const salesOrders = useMemo(
    () => getResponseRows(salesOrdersResponse),
    [salesOrdersResponse],
  );

  const pagination = useMemo(
    () => getResponsePagination(salesOrdersResponse),
    [salesOrdersResponse],
  );

  const backendSummary = useMemo(
    () => getResponseSummary(salesOrdersResponse, salesOrders),
    [salesOrdersResponse, salesOrders],
  );

  // --------------------------------------------------
  // PAGINATION STATE
  // --------------------------------------------------

  const [page, setPage] = useState(1);

  // Number of orders requested from backend per page
  const limit = 50;

  // --------------------------------------------------
  // SERVER-SIDE FILTER STATES
  // --------------------------------------------------

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(getTodayDate());

  const [division, setDivision] = useState("ALL");
  const [customer, setCustomer] = useState("ALL");

  const [soNo, setSoNo] = useState("");

  const [route, setRoute] = useState("ALL");
  const [routeOptions, setRouteOptions] = useState(["ALL"]);
  const [status, setStatus] = useState("All");

  // Filters that have actually been applied
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: "",
    endDate: getTodayDate(),
    division: "ALL",
    customer: "ALL",
    route: "ALL",
    soNo: "ALL",
    status: "ALL",
  });

  // --------------------------------------------------
  // CLIENT-SIDE FILTER STATES
  // --------------------------------------------------

  const [search, setSearch] = useState("");

  const [rateAdjustmentFilter, setRateAdjustmentFilter] = useState("ALL");

  // Check whether logged-in user is Junior Merchandiser
  const isJuniorMerchandiser =
    String(role || "")
      .trim()
      .toLowerCase() === "juniormerchandiser";

  // --------------------------------------------------
  // VIEW STATE
  // --------------------------------------------------

  const [isTable, setTable] = useState(true);

  // --------------------------------------------------
  // EDIT DIALOG STATE
  // --------------------------------------------------

  const [editOpen, setEditOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // --------------------------------------------------
  // FETCH SALES ORDERS
  // --------------------------------------------------

  const loadSalesOrders = useCallback(
    (filters, currentPage = 1) => {
      dispatch(
        fetchSalesOrders({
          startDate: filters.startDate || "",
          endDate: filters.endDate || getTodayDate(),
          division: filters.division || "ALL",
          customer: filters.customer || "ALL",
          soNo: filters.soNo || "ALL",
          route: filters.route || "ALL",

          // Backend pagination parameters
          page: currentPage,
          limit,
          status: filters.status || "ALL",
        }),
      );
    },
    [dispatch],
  );

  // --------------------------------------------------
  // INITIAL DATA LOAD
  // --------------------------------------------------

  useEffect(() => {
    loadSalesOrders(appliedFilters, 1);
  }, [loadSalesOrders]);

  // --------------------------------------------------
  // ROUTE OPTIONS
  // --------------------------------------------------

  // Suggestions are collected from currently loaded orders.
  // Manual route typing is also supported in the filter UI.
  useEffect(() => {
    const routes = salesOrders
      .map((item) => String(item?.route || "").trim())
      .filter(Boolean);

    setRouteOptions((prev) => [
      "ALL",
      ...new Set([...prev.filter((r) => r !== "ALL"), ...routes]),
    ]);
  }, [salesOrders]);

  // --------------------------------------------------
  // APPLY SERVER-SIDE FILTERS
  // --------------------------------------------------

  const handleApplyFilters = () => {
    const filters = {
      startDate,
      endDate: endDate || getTodayDate(),
      division,
      customer,
      route,
      soNo: soNo.trim() || "ALL",
      status,
    };

    // Save applied filters
    setAppliedFilters(filters);

    // New filter search always starts from page 1
    setPage(1);

    // Fetch first page with applied filters
    loadSalesOrders(filters, 1);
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
      route: "ALL",
      soNo: "ALL",
      status: "ALL",
    };

    // Reset filter input states
    setStartDate("");
    setEndDate(filters.endDate);
    setDivision("ALL");
    setCustomer("ALL");
    setRoute("ALL");
    setSoNo("");

    // Reset client-side filters
    setSearch("");
    setStatus("All");
    setRateAdjustmentFilter("ALL");

    // Save reset filters
    setAppliedFilters(filters);

    // Reset pagination
    setPage(1);

    // Fetch first page with default filters
    loadSalesOrders(filters, 1);
  };

  // --------------------------------------------------
  // HANDLE PAGE CHANGE
  // --------------------------------------------------

  const handlePageChange = (_, newPage) => {
    if (newPage === page) return;

    setPage(newPage);

    // Fetch requested page using existing applied filters
    loadSalesOrders(appliedFilters, newPage);
  };

  // --------------------------------------------------
  // REFRESH DATA
  // --------------------------------------------------

  const handleRefresh = useCallback(() => {
    loadSalesOrders(appliedFilters, page);
  }, [loadSalesOrders, appliedFilters, page]);

  // --------------------------------------------------
  // CUSTOMER OPTIONS
  // --------------------------------------------------

  // Customer suggestions come from currently loaded orders.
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
  // KPI SUMMARY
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
  // CLIENT-SIDE SEARCH AND STATUS FILTER
  // --------------------------------------------------

  const filteredRows = useMemo(() => {
    const normalizedSearch = String(search || "")
      .trim()
      .toLowerCase();

    return salesOrders.filter((row) => {
      // General search applies to the currently loaded page only.
      // SO Number and Route have separate server-side filters.
      const searchableFields = [
        row.customer,
        row.product_name,
        row.skucode,
        row.order_received_by,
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

      // Check rate adjustment status
      const isRateAdjusted =
        row.is_rate_adjusted === true ||
        ["true", "1", "yes"].includes(
          String(row.is_rate_adjusted ?? "")
            .trim()
            .toLowerCase(),
        );

      // Junior Merchandiser rate adjustment filter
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
  // EDIT SALES ORDER
  // --------------------------------------------------

  const handleEdit = useCallback((row) => {
    setSelectedOrder(row);
    setEditOpen(true);
  }, []);

  // --------------------------------------------------
  // CLOSE EDIT DIALOG
  // --------------------------------------------------

  const handleEditClose = useCallback(() => {
    setEditOpen(false);
    setSelectedOrder(null);
  }, []);

  // --------------------------------------------------
  // AFTER SUCCESSFUL EDIT
  // --------------------------------------------------

  const handleEditSuccess = useCallback(() => {
    setEditOpen(false);
    setSelectedOrder(null);

    // Reload current page after successful edit
    loadSalesOrders(appliedFilters, page);
  }, [loadSalesOrders, appliedFilters, page]);

  // --------------------------------------------------
  // PRINT SALES ORDERS
  // --------------------------------------------------

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // --------------------------------------------------
  // EDIT PERMISSION
  // --------------------------------------------------

  const canEdit = useMemo(() => {
    const roleLower = String(role || "")
      .trim()
      .toLowerCase();

    return roleLower === "supervisor" || roleLower === "juniormerchandiser";
  }, [role]);

  // --------------------------------------------------
  // PAGINATION DISPLAY VALUES
  // --------------------------------------------------

  const totalPages = Number(pagination.totalPages || 0);
  const totalOrders = Number(pagination.totalOrders || 0);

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
      {/* --------------------------------------------------
          HEADER
      -------------------------------------------------- */}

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

      {/* --------------------------------------------------
          KPI CARDS
      -------------------------------------------------- */}

      <Grid container spacing={2} mb={3}>
        {/* Total Orders */}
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

        {/* Pending Orders */}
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

        {/* Completed Orders */}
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

      {/* --------------------------------------------------
          SERVER-SIDE FILTERS
      -------------------------------------------------- */}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Order Filters
        </Typography>

        <Grid container spacing={2} alignItems="center">
          {/* Start Date */}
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

          {/* End Date */}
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

          {/* Division */}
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

          {/* SO NUMBER FILTER */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              size="small"
              label="SO Number"
              placeholder="e.g. ANF00028"
              value={soNo}
              onChange={(e) => setSoNo(e.target.value)}
            />
          </Grid>
          {/* STATUS FILTER */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="ALL">All Status</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
            </TextField>
          </Grid>

          {/* ROUTE FILTER WITH MANUAL INPUT AND SUGGESTIONS */}
          <Grid item xs={12} sm={6} md={2}>
            <Autocomplete
              freeSolo
              options={routeOptions.filter((item) => item !== "ALL")}
              value={route === "ALL" ? "" : route}
              inputValue={route === "ALL" ? "" : route}
              onInputChange={(_, value) => {
                setRoute(value.trim() ? value : "ALL");
              }}
              onChange={(_, value) => {
                setRoute(value?.trim() || "ALL");
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  size="small"
                  label="Route"
                  placeholder="Select or type route"
                />
              )}
            />
          </Grid>

          {/* CUSTOMER FILTER */}
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              size="small"
              options={customers}
              value={customer}
              onChange={(_, value) => setCustomer(value || "ALL")}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Customer"
                  placeholder="Select customer"
                />
              )}
            />
          </Grid>

          {/* APPLY AND RESET BUTTONS */}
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

      {/* --------------------------------------------------
          CLIENT-SIDE FILTERS AND VIEW CONTROLS
      -------------------------------------------------- */}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Search & View
        </Typography>

        <Grid container spacing={2} alignItems="center">
          {/* General Search */}
          <Grid item xs={12} sm={6} md={5}>
            <TextField
              fullWidth
              size="small"
              label="Search Current Page: Customer / Product / SKU"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          {/* Status Filter */}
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

          {/* Rate Adjustment Filter */}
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

          {/* Table / Cards Toggle */}
          <Grid item xs={12} sm={6} md={2}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setTable((prev) => !prev)}
            >
              {isTable ? "Cards View" : "Table View"}
            </Button>
          </Grid>

          {/* Current Page Rows Count */}
          <Grid item xs={12}>
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="right"
            >
              Showing {filteredRows.length} item rows on this page
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* --------------------------------------------------
          SALES ORDER RESULTS
      -------------------------------------------------- */}

      <Box
        className="sales-order-print-area"
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        {/* TABLE VIEW */}
        {isTable ? (
          <SalesOrderTable rows={filteredRows} loading={loading} />
        ) : (
          /* CARDS VIEW */
          <SalesOrderCards
            rows={filteredRows}
            loading={loading}
            onEdit={handleEdit}
          />
        )}
      </Box>

      {/* --------------------------------------------------
          SERVER-SIDE PAGINATION CONTROLS
      -------------------------------------------------- */}

      <Paper
        sx={{
          mt: 2,
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        {/* Total Matching Orders */}
        <Box>
          <Typography variant="body2" color="text.secondary">
            Total Matching Orders
          </Typography>

          <Typography fontWeight={700}>{totalOrders}</Typography>
        </Box>

        {/* Current Page Information */}
        <Box>
          <Typography variant="body2" color="text.secondary">
            Page {page} of {totalPages}
          </Typography>
        </Box>

        {/* Page Navigation */}
        <Pagination
          count={totalPages}
          page={page}
          onChange={handlePageChange}
          color="primary"
          shape="rounded"
          disabled={loading || totalPages === 0}
          showFirstButton
          showLastButton
        />
      </Paper>

      {/* --------------------------------------------------
          PRINT VIEW
      -------------------------------------------------- */}

      <Box className="sales-order-print-only">
        <SalesOrderPrint
          title="SALES ORDER REPORT"
          rows={filteredRows}
          columns={salesOrderColumns}
        />
      </Box>

      {/* --------------------------------------------------
          EDIT SALES ORDER DIALOG
      -------------------------------------------------- */}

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

// --------------------------------------------------
// EXPORT COMPONENT
// --------------------------------------------------

export default SalesOrder;
