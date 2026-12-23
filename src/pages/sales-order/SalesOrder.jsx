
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

  if (Array.isArray(response?.rows)) return response.rows;

  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.rows)) {
    return response.data.rows;
  }

  if (Array.isArray(response?.data?.data?.rows)) {
    return response.data.data.rows;
  }

  return [];
};

const getResponsePagination = (response) => {
  return (
    response?.pagination ||
    response?.data?.pagination ||
    response?.data?.data?.pagination ||
    {
      totalOrders: 0,
      currentPage: 1,
      totalPages: 0,
      limit: 50,
    }
  );
};

const getResponseSummary = (response) => {
  return (
    response?.summary ||
    response?.data?.summary ||
    response?.data?.data?.summary ||
    {}
  );
};

const getResponseCustomers = (response) => {
  const list =
    response?.customers ||
    response?.data?.customers ||
    response?.data?.data?.customers ||
    [];

  return [
    "ALL",
    ...list
      .filter(Boolean)
      .map((name) => String(name).trim())
      .filter(Boolean)
      .filter((name) => name.toUpperCase() !== "ALL"),
  ];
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
    () => getResponseSummary(salesOrdersResponse),
    [salesOrdersResponse],
  );

  const customers = useMemo(
    () => getResponseCustomers(salesOrdersResponse),
    [salesOrdersResponse],
  );

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  const [page, setPage] = useState(1);

  const limit = 50;

  // --------------------------------------------------
  // SERVER-SIDE FILTER STATES
  // --------------------------------------------------

  const [startDate, setStartDate] = useState(()=>{
    const date = new Date();
    date.setDate(date.getDate() - 2);
    return date.toISOString().split("T")[0]
  });
  const [endDate, setEndDate] = useState(getTodayDate());

  const [division, setDivision] = useState("ALL");
  const [customer, setCustomer] = useState("ALL");
  const [soNo, setSoNo] = useState("");

  const [route, setRoute] = useState("ALL");
  const [routeOptions, setRouteOptions] = useState(["ALL"]);

  const [serverStatus, setServerStatus] = useState("ALL");

  // Applied filters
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
  // CLIENT-SIDE FILTERS
  // --------------------------------------------------

  const [search, setSearch] = useState("");

  const [rateAdjustmentFilter, setRateAdjustmentFilter] =
    useState("ALL");

  const isJuniorMerchandiser =
    String(role || "").trim().toLowerCase() ===
    "juniormerchandiser";

  // --------------------------------------------------
  // VIEW STATE
  // --------------------------------------------------

  const [isTable, setTable] = useState(true);

  // --------------------------------------------------
  // EDIT DIALOG
  // --------------------------------------------------

  const [editOpen, setEditOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // --------------------------------------------------
  // FETCH SALES ORDERS
  // --------------------------------------------------

  const loadSalesOrders = useCallback(
    (filters, currentPage = 1) => {
      return dispatch(
        fetchSalesOrders({
          startDate: filters.startDate || "",
          endDate: filters.endDate || getTodayDate(),
          division: filters.division || "ALL",
          customer: filters.customer || "ALL",
          soNo: filters.soNo || "ALL",
          route: filters.route || "ALL",
          status: filters.status || "ALL",
          page: currentPage,
          limit,
        }),
      );
    },
    [dispatch],
  );

  // --------------------------------------------------
  // INITIAL LOAD
  // --------------------------------------------------

  useEffect(() => {
    loadSalesOrders(appliedFilters, 1);
  }, [loadSalesOrders]);

  // --------------------------------------------------
  // ROUTE OPTIONS
  // --------------------------------------------------

  useEffect(() => {
    const routes = salesOrders
      .map((item) => String(item?.route || "").trim())
      .filter(Boolean);

    setRouteOptions((prev) => [
      "ALL",
      ...new Set([
        ...prev.filter((r) => r !== "ALL"),
        ...routes,
      ]),
    ]);
  }, [salesOrders]);

  // --------------------------------------------------
  // APPLY FILTERS
  // --------------------------------------------------

  const handleApplyFilters = () => {
    const filters = {
      startDate,
      endDate: endDate || getTodayDate(),
      division,
      customer,
      route,
      soNo: soNo.trim() || "ALL",
      status: serverStatus,
    };

    setAppliedFilters(filters);
    setPage(1);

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

    setStartDate("");
    setEndDate(filters.endDate);
    setDivision("ALL");
    setCustomer("ALL");
    setRoute("ALL");
    setSoNo("");
    setServerStatus("ALL");

    setSearch("");
    setRateAdjustmentFilter("ALL");

    setAppliedFilters(filters);
    setPage(1);

    setRouteOptions(["ALL"]);

    loadSalesOrders(filters, 1);
  };

  // --------------------------------------------------
  // PAGE CHANGE
  // --------------------------------------------------

  const handlePageChange = (_, newPage) => {
    if (newPage === page) return;

    setPage(newPage);
    loadSalesOrders(appliedFilters, newPage);
  };

  // --------------------------------------------------
  // REFRESH
  // --------------------------------------------------

  const handleRefresh = useCallback(() => {
    loadSalesOrders(appliedFilters, page);
  }, [loadSalesOrders, appliedFilters, page]);

  // --------------------------------------------------
  // KPI SUMMARY
  // --------------------------------------------------

  const summary = useMemo(() => {
    const pending = Number(
      backendSummary.total_pending_orders || 0,
    );

    const completed = Number(
      backendSummary.completed_orders || 0,
    );

    return {
      total: pending + completed,
      pending,
      completed,
    };
  }, [backendSummary]);

  // --------------------------------------------------
  // CLIENT-SIDE SEARCH AND RATE FILTER
  // --------------------------------------------------

  const filteredRows = useMemo(() => {
    const normalizedSearch = String(search || "")
      .trim()
      .toLowerCase();

    return salesOrders.filter((row) => {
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

      return true;
    });
  }, [
    salesOrders,
    search,
    isJuniorMerchandiser,
    rateAdjustmentFilter,
  ]);

  // --------------------------------------------------
  // EDIT SALES ORDER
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

    loadSalesOrders(appliedFilters, page);
  }, [loadSalesOrders, appliedFilters, page]);

  // --------------------------------------------------
  // PRINT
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

    return (
      roleLower === "supervisor" ||
      roleLower === "juniormerchandiser"
    );
  }, [role]);

  // --------------------------------------------------
  // PAGINATION VALUES
  // --------------------------------------------------

  const totalPages = Number(pagination.totalPages || 0);

  const totalItems = Number(pagination.totalOrders || 0);

  // --------------------------------------------------
  // UI
  // --------------------------------------------------
console.log("filtered rows after pagination:",filteredRows)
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
                    Total Items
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
                    Pending Items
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
                    Completed Items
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

      {/* SERVER-SIDE FILTERS */}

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

          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={serverStatus}
              onChange={(e) => setServerStatus(e.target.value)}
            >
              <MenuItem value="ALL">All Status</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
            </TextField>
          </Grid>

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

          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              size="small"
              options={customers}
              value={customers.includes(customer) ? customer : null}
              onChange={(_, value) => setCustomer(value || "ALL")}
              getOptionLabel={(option) =>
                option === "ALL" ? "All Customers" : option
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Customer"
                  placeholder="Select customer"
                />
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

      {/* CLIENT-SIDE SEARCH AND VIEW */}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Search & View
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={7}>
            <TextField
              fullWidth
              size="small"
              label="Search Current Page: Customer / Product / SKU"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>

          {isJuniorMerchandiser && (
            <Grid item xs={12} sm={6} md={3}>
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
                <MenuItem value="NOT_ADJUSTED">
                  Not Adjusted
                </MenuItem>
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

      {/* SALES ORDER RESULTS */}

      <Box
        className="sales-order-print-area"
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        {isTable ? (
          <SalesOrderTable
            rows={filteredRows}
            loading={loading}
          />
        ) : (
          <SalesOrderCards
            rows={filteredRows}
            loading={loading}
            onEdit={handleEdit}
          />
        )}
      </Box>

      {/* SERVER-SIDE PAGINATION */}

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
        <Box>
          <Typography variant="body2" color="text.secondary">
            Total Matching Items
          </Typography>

          <Typography fontWeight={700}>
            {totalItems}
          </Typography>
        </Box>

        <Box>
          <Typography variant="body2" color="text.secondary">
            Page {page} of {totalPages}
          </Typography>
        </Box>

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

      {/* PRINT VIEW */}

      <Box className="sales-order-print-only">
        <SalesOrderPrint
          title="SALES ORDER REPORT"
          rows={filteredRows}
          columns={salesOrderColumns}
        />
      </Box>

      {/* EDIT DIALOG */}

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
