import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import DashboardCard from "../../components/dashboards/admin/DashboardCard";
import {
  getAnalyticsSummary,
  getCustomerPerformance,
} from "../../redux/slices/analyticsSlice";
import { useDispatch } from "react-redux";

/* =========================================================
   CONSTANTS
========================================================= */

const DIVISION_OPTIONS = [
  { value: "ALL", label: "All Divisions" },
  { value: "WOVEN", label: "Woven" },
  { value: "CROCHET", label: "Crochet" },
];

const ORDER_TYPE_OPTIONS = [
  { value: "CUSTOMER", label: "Customer" },
  { value: "INTERNAL", label: "Internal" },
];

/* =========================================================
   HELPERS
========================================================= */

const getLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getInitialDates = () => {
  const today = new Date();

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  return {
    startDate: getLocalDate(startOfMonth),
    endDate: getLocalDate(today),
  };
};

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const formatNumber = (value) => {
  return numberFormatter.format(Number(value) || 0);
};

// Compact number: K, L, Cr
const formatCompactNumber = (value) => {
  const number = Number(value) || 0;

  if (number >= 10000000) {
    return `${(number / 10000000).toFixed(2).replace(/\.?0+$/, "")}Cr`;
  }

  if (number >= 100000) {
    return `${(number / 100000).toFixed(2).replace(/\.?0+$/, "")}L`;
  }

  if (number >= 1000) {
    return `${(number / 1000).toFixed(2).replace(/\.?0+$/, "")}K`;
  }

  return numberFormatter.format(number);
};

const formatCompactCurrency = (value) => {
  return `₹${formatCompactNumber(value)}`;
};

const getValue = (value) => Number(value) || 0;

/* =========================================================
   FILTER FIELD
========================================================= */

const FilterField = ({ label, value, options, onChange }) => {
  return (
    <TextField
      select
      size="small"
      fullWidth
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
};

/* =========================================================
   KPI CARD
========================================================= */

const AnalysisKpiCard = ({
  title,
  value,
  subtitle,
  formatter = formatNumber,
  color = "text.primary",
}) => {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        width: "100%",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2.5,
      }}
    >
      <CardContent sx={{ p: 2.25 }}>
        <Typography variant="body2" color="text.secondary" fontWeight={600}>
          {title}
        </Typography>

        <Typography
          variant="h4"
          fontWeight={800}
          color={color}
          sx={{
            mt: 1.25,
            lineHeight: 1.2,
            wordBreak: "break-word",
            fontSize: {
              xs: "1.65rem",
              sm: "2rem",
            },
          }}
        >
          {formatter(value)}
        </Typography>

        {subtitle && (
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 1 }}
          >
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

/* =========================================================
   KPI GRID
========================================================= */

const KpiGrid = ({ summary }) => {
  const cards = [
    {
      title: "Total Orders",
      value: summary.totalSalesItems,
      subtitle: "Total sales item entries",
      formatter: formatCompactNumber,
    },
    {
      title: "Unique Sales Orders",
      value: summary.totalOrders,
      subtitle: "Distinct sales order numbers",
      formatter: formatCompactNumber,
    },
    {
      title: "Expected Sales",
      value: summary.expectedSales,
      formatter: formatCompactCurrency,
      subtitle: "Based on sales item amount",
    },
    {
      title: "Total Customers",
      value: summary.totalCustomers,
      subtitle: "Unique customers",
      formatter: formatCompactNumber,
    },
    {
      title: "Ordered Quantity",
      value: summary.orderedQty,
      subtitle: "Customer order quantity in meters",
      formatter: formatCompactNumber,
    },
    {
      title: "Dispatched Quantity",
      value: summary.dispatchedQty,
      subtitle: "Total dispatched meters",
      formatter: formatCompactNumber,
    },
    {
      title: "Pending Dispatch",
      value: summary.pendingDispatchQty,
      subtitle: "Remaining meters excluding cancelled quantity",
      formatter: formatCompactNumber,
    },
    {
      title: "Cancelled Quantity",
      value: summary.cancelledQty,
      subtitle: "Total cancelled meters",
      formatter: formatCompactNumber,
    },
  ];

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {cards.map((card) => (
        <Grid
          key={card.title}
          size={{ xs: 12, sm: 6, lg: 3 }}
          sx={{ display: "flex", minWidth: 0 }}
        >
          <AnalysisKpiCard {...card} />
        </Grid>
      ))}
    </Grid>
  );
};

/* =========================================================
   ORDER STATUS CARD
========================================================= */

const OrderStatusCard = ({ summary }) => {
  const statuses = [
    {
      label: "Completed Orders",
      value: summary.completedOrders,
      color: "success",
    },
    {
      label: "Pending Orders",
      value: summary.pendingOrders,
      color: "warning",
    },
    {
      label: "Fully Cancelled",
      value: summary.cancelledOrders,
      color: "error",
    },
    {
      label: "Partially Cancelled",
      value: summary.partiallyCancelledOrders,
      color: "info",
    },
  ];

  return (
    <DashboardCard
      title="Order Status"
      subtitle="Order-wise status summary for selected filters"
    >
      <Stack spacing={2}>
        {statuses.map((item) => (
          <Stack
            key={item.label}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Typography variant="body2" fontWeight={600}>
              {item.label}
            </Typography>

            <Chip
              label={formatNumber(item.value)}
              color={item.color}
              variant="outlined"
              size="small"
            />
          </Stack>
        ))}
      </Stack>
    </DashboardCard>
  );
};

/* =========================================================
   QUANTITY PERFORMANCE
========================================================= */

const QuantityPerformanceCard = ({ summary }) => {
  const orderedQty = getValue(summary.orderedQty);
  const dispatchedQty = getValue(summary.dispatchedQty);
  const cancelledQty = getValue(summary.cancelledQty);

  const activeOrderQty = Math.max(orderedQty - cancelledQty, 0);

  const dispatchPercentage = activeOrderQty
    ? Math.min((dispatchedQty / activeOrderQty) * 100, 100)
    : 0;

  return (
    <DashboardCard
      title="Quantity Performance"
      subtitle="Ordered quantity vs dispatched quantity"
    >
      <Stack spacing={2.5}>
        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="body2" color="text.secondary">
              Ordered Quantity
            </Typography>

            <Typography fontWeight={700}>
              {formatNumber(orderedQty)} m
            </Typography>
          </Stack>
        </Box>

        <Divider />

        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="body2" color="text.secondary">
              Dispatched Quantity
            </Typography>

            <Typography fontWeight={700} color="success.main">
              {formatNumber(dispatchedQty)} m
            </Typography>
          </Stack>
        </Box>

        <Divider />

        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="body2" color="text.secondary">
              Cancelled Quantity
            </Typography>

            <Typography fontWeight={700} color="error.main">
              {formatNumber(cancelledQty)} m
            </Typography>
          </Stack>
        </Box>

        <Divider />

        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="body2" fontWeight={700}>
              Dispatch Fulfillment
            </Typography>

            <Typography variant="h6" fontWeight={800} color="primary.main">
              {dispatchPercentage.toFixed(1)}%
            </Typography>
          </Stack>

          <Box
            sx={{
              height: 10,
              bgcolor: "action.hover",
              borderRadius: 5,
              overflow: "hidden",
              mt: 1.25,
            }}
          >
            <Box
              sx={{
                height: "100%",
                width: `${dispatchPercentage}%`,
                bgcolor: "success.main",
                borderRadius: 5,
                transition: "width 0.3s ease",
              }}
            />
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 1 }}
          >
            Dispatched quantity / (Ordered quantity - Cancelled quantity)
          </Typography>
        </Box>
      </Stack>
    </DashboardCard>
  );
};

/* =========================================================
   SUMMARY NORMALIZER
========================================================= */

const normalizeSummary = (data = {}) => {
  // API returns data as an array
  const row = Array.isArray(data) ? data[0] || {} : data || {};

  return {
    totalOrders: Number(row.total_orders) || 0,

    totalSalesItems: Number(row.total_sales_items) || 0,

    expectedSales: Number(row.expected_sales) || 0,

    totalCustomers: Number(row.total_customers) || 0,

    orderedQty:
      Number(row.total_ordered_qty_meter ?? row.total_received_qty) || 0,

    dispatchedQty: Number(row.total_dispatched_qty) || 0,

    pendingDispatchQty: Number(row.pending_dispatch_qty) || 0,

    cancelledQty: Number(row.total_cancelled_qty) || 0,

    completedOrders: Number(row.completed_orders) || 0,

    pendingOrders: Number(row.pending_orders) || 0,

    cancelledOrders: Number(row.cancelled_orders) || 0,

    partiallyCancelledOrders: Number(row.partially_cancelled_orders) || 0,
  };
};

/* =========================================================
   TOP 10 CUSTOMER PERFORMANCE TABLE
========================================================= */

const CustomerPerformanceCard = ({
  rows = [],
  loading = false,
  error = "",
}) => {
  return (
    <DashboardCard
      title="Top 10 Customers Performance"
      subtitle="Customer-wise sales and dispatch performance for selected filters"
    >
      <Stack spacing={2}>
        {loading && (
          <Stack direction="row" alignItems="center" spacing={1}>
            <CircularProgress size={17} />
            <Typography variant="caption" color="text.secondary">
              Loading customer performance...
            </Typography>
          </Stack>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && rows.length === 0 && (
          <Alert severity="info">
            No customer performance data found for the selected filters.
          </Alert>
        )}

        {rows.length > 0 && (
          <TableContainer
            sx={{
              width: "100%",
              overflowX: "auto",
            }}
          >
            <Table
              size="small"
              sx={{
                minWidth: 1050,
                "& th": {
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                  bgcolor: "action.hover",
                },
                "& td": {
                  whiteSpace: "nowrap",
                },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell align="right">Orders</TableCell>
                  <TableCell align="right">Sales Items</TableCell>
                  <TableCell align="right">Expected Sales</TableCell>
                  <TableCell align="right">Ordered (m)</TableCell>
                  <TableCell align="right">Dispatched (m)</TableCell>
                  <TableCell align="right">Cancelled (m)</TableCell>
                  <TableCell align="right">Pending (m)</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {rows.map((row, index) => (
                  <TableRow key={`${row.customer}-${index}`} hover>
                    <TableCell>
                      <Chip
                        label={index + 1}
                        size="small"
                        color={index === 0 ? "primary" : "default"}
                        variant="outlined"
                      />
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight={700} variant="body2">
                        {row.customer || "Unknown"}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      {formatNumber(row.total_orders)}
                    </TableCell>

                    <TableCell align="right">
                      {formatNumber(row.total_sales_items)}
                    </TableCell>

                    <TableCell align="right">
                      <Typography fontWeight={700} color="success.main">
                        {formatCompactCurrency(row.expected_sales)}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      {formatNumber(row.ordered_qty)}
                    </TableCell>

                    <TableCell align="right">
                      <Typography color="success.main">
                        {formatNumber(row.dispatched_qty)}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography color="error.main">
                        {formatNumber(row.cancelled_qty)}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography fontWeight={700} color="warning.main">
                        {formatNumber(row.pending_dispatch_qty)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Typography variant="caption" color="text.secondary">
          Showing {rows.length} customers, ranked by expected sales. Maximum 10
          customers.
        </Typography>
      </Stack>
    </DashboardCard>
  );
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

const AnalysisPage = () => {
  const initialDates = useMemo(() => getInitialDates(), []);

  const [filters, setFilters] = useState({
    ...initialDates,
    division: "ALL",
    orderType: "CUSTOMER",
  });

  const [summary, setSummary] = useState(normalizeSummary());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customerRows, setCustomerRows] = useState([]);

  const [customerLoading, setCustomerLoading] = useState(false);

  const [customerError, setCustomerError] = useState("");

  const updateFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const dispatch = useDispatch();
  useEffect(() => {
    let isActive = true;

    const fetchOverview = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await dispatch(getAnalyticsSummary(filters)).unwrap();

        console.log("Analysis API Response:", response);
        if (!response?.success) {
          throw new Error(
            response?.message || "Failed to fetch analysis overview.",
          );
        }

        if (isActive) {
          setSummary(normalizeSummary(response.data));
        }
      } catch (err) {
        console.error("Analysis overview error:", err);

        if (isActive) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Unable to load analysis data.",
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    if (filters.startDate && filters.endDate) {
      fetchOverview();
    }

    return () => {
      isActive = false;
    };
  }, [filters]);

  /* =========================================================
   FETCH TOP 10 CUSTOMER PERFORMANCE
========================================================= */

  useEffect(() => {
    let isActive = true;

    const fetchCustomerPerformance = async () => {
      setCustomerLoading(true);
      setCustomerError("");

      try {
        const response = await dispatch(
          getCustomerPerformance(filters),
        ).unwrap();

        console.log("Customer Performance API Response:", response);

        if (!response?.success) {
          throw new Error(
            response?.message || "Failed to fetch customer performance.",
          );
        }

        if (isActive) {
          setCustomerRows(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        console.error("Customer Performance Error:", err);

        if (isActive) {
          setCustomerError(
            typeof err === "string"
              ? err
              : err?.message || "Unable to load customer performance.",
          );
        }
      } finally {
        if (isActive) {
          setCustomerLoading(false);
        }
      }
    };

    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate <= filters.endDate
    ) {
      fetchCustomerPerformance();
    }

    return () => {
      isActive = false;
    };
  }, [dispatch, filters]);

  const isDateInvalid =
    !filters.startDate ||
    !filters.endDate ||
    filters.startDate > filters.endDate;

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "100%",
        p: {
          xs: 1.5,
          sm: 2,
          md: 2.5,
        },
        boxSizing: "border-box",
        overflowX: "hidden",
      }}
    >
      {/* HEADER */}

      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={800}>
            Analysis Dashboard
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Sales orders, expected sales, dispatch and cancellation analysis
          </Typography>
        </Box>

        {loading && (
          <Stack direction="row" spacing={1} alignItems="center">
            <CircularProgress size={17} />
            <Typography variant="caption" color="text.secondary">
              Updating analysis...
            </Typography>
          </Stack>
        )}
      </Stack>

      {/* FILTERS */}

      <Card
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2.5,
          mb: 3,
        }}
      >
        <CardContent>
          <Typography fontWeight={700} sx={{ mb: 2 }}>
            Filters
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Start Date"
                value={filters.startDate}
                onChange={(event) =>
                  updateFilter("startDate", event.target.value)
                }
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="End Date"
                value={filters.endDate}
                onChange={(event) =>
                  updateFilter("endDate", event.target.value)
                }
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <FilterField
                label="Division"
                value={filters.division}
                options={DIVISION_OPTIONS}
                onChange={(value) => updateFilter("division", value)}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <FilterField
                label="Order Type"
                value={filters.orderType}
                options={ORDER_TYPE_OPTIONS}
                onChange={(value) => updateFilter("orderType", value)}
              />
            </Grid>
          </Grid>

          {isDateInvalid && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Please select a valid start date and end date.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* ERROR */}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* KPI CARDS */}

      <KpiGrid summary={summary} />

      {/* PERFORMANCE SECTION */}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }} sx={{ display: "flex", minWidth: 0 }}>
          <Box sx={{ width: "100%" }}>
            <OrderStatusCard summary={summary} />
          </Box>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }} sx={{ display: "flex", minWidth: 0 }}>
          <Box sx={{ width: "100%" }}>
            <QuantityPerformanceCard summary={summary} />
          </Box>
        </Grid>
      </Grid>
      {/* TOP 10 CUSTOMER PERFORMANCE */}

      <Box sx={{ mt: 2 }}>
        <CustomerPerformanceCard
          rows={customerRows}
          loading={customerLoading}
          error={customerError}
        />
      </Box>
    </Box>
  );
};

export default AnalysisPage;
