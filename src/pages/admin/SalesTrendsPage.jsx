
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";

import {
  TrendingUp,
  TrendingDown,
  ReceiptLong,
  CurrencyRupee,
  Inventory2,
  LocalShipping,
  Refresh,
  Assessment,
} from "@mui/icons-material";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getSalesTrends } from "../../redux/slices/analyticsSlice";

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const COLORS = {
  primary: "#6366F1",
  secondary: "#8B5CF6",
  cyan: "#06B6D4",
  green: "#10B981",
  orange: "#F59E0B",
  red: "#EF4444",
  pink: "#EC4899",
  blue: "#3B82F6",
};

const PERIOD_OPTIONS = [
  { label: "Weekly", value: "WEEKLY" },
  { label: "Monthly", value: "MONTHLY" },
  { label: "Half Yearly", value: "HALFYEARLY" },
  { label: "Yearly", value: "YEARLY" },
];

const DIVISION_OPTIONS = [
  { label: "All Divisions", value: "ALL" },
  { label: "Woven", value: "WOVEN" },
  { label: "Crochet", value: "CROCHET" },
];

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const formatNumber = (value) =>
  numberFormatter.format(Number(value) || 0);

const formatCurrency = (value) =>
  currencyFormatter.format(Number(value) || 0);

const formatCompactCurrency = (value) => {
  const number = Number(value) || 0;

  if (number >= 10000000) {
    return `₹${(number / 10000000).toFixed(2)}Cr`;
  }

  if (number >= 100000) {
    return `₹${(number / 100000).toFixed(2)}L`;
  }

  if (number >= 1000) {
    return `₹${(number / 1000).toFixed(1)}K`;
  }

  return `₹${number.toFixed(0)}`;
};

const getValue = (value) => Number(value) || 0;

const getCurrentMonthDates = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const lastDay = String(today.getDate()).padStart(2, "0");

  return {
    startDate: `${year}-${month}-01`,
    endDate: `${year}-${month}-${lastDay}`,
  };
};

// --------------------------------------------------
// DATE LABEL
// --------------------------------------------------

const getPeriodLabel = (value, period) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();

  if (period === "YEARLY") {
    return String(year);
  }

  if (period === "HALFYEARLY") {
    return `${month < 6 ? "H1" : "H2"} ${year}`;
  }

  if (period === "MONTHLY") {
    return date.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
};

// --------------------------------------------------
// RESPONSE NORMALIZER
// --------------------------------------------------

const normalizeResponse = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  return [];
};

// --------------------------------------------------
// CUSTOM TOOLTIP
// --------------------------------------------------

const SalesChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <Card
      sx={{
        minWidth: 190,
        borderRadius: 2,
        boxShadow: "0 10px 35px rgba(0,0,0,0.15)",
        border: "1px solid #E2E8F0",
      }}
    >
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Typography fontWeight={800} mb={1}>
          {label}
        </Typography>

        {payload.map((item, index) => (
          <Stack
            key={index}
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
            mb={0.7}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                sx={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  bgcolor: item.color,
                }}
              />

              <Typography variant="caption" color="text.secondary">
                {item.name}
              </Typography>
            </Stack>

            <Typography variant="body2" fontWeight={700}>
              {item.name?.toLowerCase().includes("sales")
                ? formatCurrency(item.value)
                : formatNumber(item.value)}
            </Typography>
          </Stack>
        ))}
      </CardContent>
    </Card>
  );
};

// --------------------------------------------------
// KPI CARD
// --------------------------------------------------

const KpiCard = ({
  title,
  value,
  subtitle,
  icon,
  color,
  growth,
  isCurrency = false,
}) => {
  const isPositive = Number(growth) >= 0;
  const hasGrowth = growth !== null && growth !== undefined;

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        border: "1px solid",
        borderColor: "divider",
        overflow: "hidden",
        position: "relative",
        transition: "0.25s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: `0 12px 30px ${color}20`,
          borderColor: color,
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 4,
          background: `linear-gradient(90deg, ${color}, ${color}70)`,
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              fontWeight={600}
              mb={1}
            >
              {title}
            </Typography>

            <Typography
              variant="h5"
              fontWeight={800}
              sx={{ letterSpacing: "-0.7px" }}
            >
              {isCurrency
                ? formatCompactCurrency(value)
                : formatNumber(value)}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              mt={1}
            >
              {subtitle}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2.5,
              bgcolor: `${color}15`,
              color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
        </Stack>

        {hasGrowth && (
          <Stack direction="row" alignItems="center" spacing={0.6} mt={2}>
            {isPositive ? (
              <TrendingUp sx={{ fontSize: 17, color: "success.main" }} />
            ) : (
              <TrendingDown sx={{ fontSize: 17, color: "error.main" }} />
            )}

            <Typography
              variant="caption"
              fontWeight={800}
              color={isPositive ? "success.main" : "error.main"}
            >
              {Math.abs(Number(growth)).toFixed(2)}%
            </Typography>

            <Typography variant="caption" color="text.secondary">
              vs previous period
            </Typography>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

// --------------------------------------------------
// CHART CARD
// --------------------------------------------------

const ChartCard = ({ title, subtitle, children, action }) => (
  <Card
    elevation={0}
    sx={{
      height: "100%",
      borderRadius: 3,
      border: "1px solid",
      borderColor: "divider",
    }}
  >
    <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        mb={2}
      >
        <Box>
          <Typography fontWeight={800} fontSize={16}>
            {title}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>

        {action}
      </Stack>

      {children}
    </CardContent>
  </Card>
);

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

const SalesTrendsPage = () => {
  const dispatch = useDispatch();

  const initialDates = getCurrentMonthDates();

  const [filters, setFilters] = useState({
    startDate: initialDates.startDate,
    endDate: initialDates.endDate,
    division: "ALL",
    period: "MONTHLY",
  });

  const [appliedFilters, setAppliedFilters] = useState(filters);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ------------------------------------------------
  // FETCH SALES TRENDS
  // ------------------------------------------------

  useEffect(() => {
    let active = true;

    const fetchSalesTrends = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await dispatch(
          getSalesTrends(appliedFilters)
        ).unwrap();

        if (active) {
          setRows(normalizeResponse(response));
        }
      } catch (err) {
        if (active) {
          setRows([]);
          setError(
            typeof err === "string"
              ? err
              : err?.message || "Unable to fetch sales trends."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchSalesTrends();

    return () => {
      active = false;
    };
  }, [dispatch, appliedFilters]);

  // ------------------------------------------------
  // FILTER HANDLERS
  // ------------------------------------------------

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleApplyFilters = () => {
    if (!filters.startDate || !filters.endDate) {
      setError("Please select both start date and end date.");
      return;
    }

    if (filters.startDate > filters.endDate) {
      setError("Start date cannot be greater than end date.");
      return;
    }

    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    const dates = getCurrentMonthDates();

    const defaultFilters = {
      ...dates,
      division: "ALL",
      period: "MONTHLY",
    };

    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  };

  // ------------------------------------------------
  // CALCULATE SUMMARY
  // ------------------------------------------------

  const summary = useMemo(() => {
    const current = rows.reduce(
      (acc, row) => {
        acc.totalOrders += getValue(row.total_orders);
        acc.totalSalesItems += getValue(row.total_sales_items);
        acc.expectedSales += getValue(row.expected_sales);
        acc.orderedQty += getValue(row.ordered_qty);
        acc.dispatchedQty += getValue(row.dispatched_qty);
        acc.cancelledQty += getValue(row.cancelled_qty);
        acc.pendingQty += getValue(row.pending_dispatch_qty);

        return acc;
      },
      {
        totalOrders: 0,
        totalSalesItems: 0,
        expectedSales: 0,
        orderedQty: 0,
        dispatchedQty: 0,
        cancelledQty: 0,
        pendingQty: 0,
      }
    );

    const previousSales = rows.reduce(
      (sum, row) =>
        sum + getValue(row.previous_expected_sales),
      0
    );

    const previousOrders = rows.reduce(
      (sum, row) =>
        sum + getValue(row.previous_total_orders),
      0
    );

    const salesGrowth =
      previousSales > 0
        ? ((current.expectedSales - previousSales) / previousSales) * 100
        : null;

    const orderGrowth =
      previousOrders > 0
        ? ((current.totalOrders - previousOrders) / previousOrders) * 100
        : null;

    return {
      ...current,
      previousSales,
      previousOrders,
      salesGrowth,
      orderGrowth,
    };
  }, [rows]);

  // ------------------------------------------------
  // CHART DATA
  // ------------------------------------------------

  const salesChartData = useMemo(
    () =>
      rows.map((row) => ({
        period: getPeriodLabel(
          row.period_start,
          appliedFilters.period
        ),
        currentSales: getValue(row.expected_sales),
        previousSales: getValue(row.previous_expected_sales),
      })),
    [rows, appliedFilters.period]
  );

  const quantityChartData = useMemo(
    () =>
      rows.map((row) => ({
        period: getPeriodLabel(
          row.period_start,
          appliedFilters.period
        ),
        ordered: getValue(row.ordered_qty),
        dispatched: getValue(row.dispatched_qty),
        cancelled: getValue(row.cancelled_qty),
        pending: getValue(row.pending_dispatch_qty),
      })),
    [rows, appliedFilters.period]
  );

  const quantityDistribution = useMemo(
    () => [
      {
        name: "Dispatched",
        value: summary.dispatchedQty,
        color: COLORS.green,
      },
      {
        name: "Pending",
        value: summary.pendingQty,
        color: COLORS.orange,
      },
      {
        name: "Cancelled",
        value: summary.cancelledQty,
        color: COLORS.red,
      },
    ].filter((item) => item.value > 0),
    [summary]
  );

  const hasData = rows.length > 0;

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 }, minWidth: 0 }}>
      {/* HEADER */}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Assessment />
            </Box>

            <Typography variant="h5" fontWeight={900}>
              Sales Trends
            </Typography>
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            mt={1}
          >
            Track sales performance and compare previous periods.
          </Typography>
        </Box>

        <Chip
          label="CUSTOMER ORDERS"
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 800, letterSpacing: 0.5 }}
        />
      </Stack>

      {/* FILTERS */}

      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          mb: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            mb={2}
          >
            <Typography fontWeight={800}>
              Report Filters
            </Typography>

            <Tooltip title="Reset filters">
              <IconButton onClick={handleReset} size="small">
                <Refresh />
              </IconButton>
            </Tooltip>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(5, 1fr)",
              },
              gap: 2,
              alignItems: "center",
            }}
          >
            <TextField
              label="Start Date"
              type="date"
              name="startDate"
              size="small"
              fullWidth
              value={filters.startDate}
              onChange={handleFilterChange}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="End Date"
              type="date"
              name="endDate"
              size="small"
              fullWidth
              value={filters.endDate}
              onChange={handleFilterChange}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: filters.startDate }}
            />

            <TextField
              select
              label="Division"
              name="division"
              size="small"
              fullWidth
              value={filters.division}
              onChange={handleFilterChange}
            >
              {DIVISION_OPTIONS.map((option) => (
                <MenuItem
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Trend Period"
              name="period"
              size="small"
              fullWidth
              value={filters.period}
              onChange={handleFilterChange}
            >
              {PERIOD_OPTIONS.map((option) => (
                <MenuItem
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="contained"
              onClick={handleApplyFilters}
              disabled={loading}
              sx={{
                height: 40,
                borderRadius: 2,
                fontWeight: 800,
                background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary})`,
                boxShadow: "none",
                "&:hover": {
                  boxShadow: `0 5px 15px ${COLORS.primary}40`,
                },
              }}
            >
              Apply Filters
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* ERROR */}

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {/* LOADING */}

      {loading && (
        <Box
          sx={{
            minHeight: 260,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <CircularProgress
            size={45}
            thickness={4}
            sx={{ color: COLORS.primary }}
          />

          <Typography color="text.secondary" fontWeight={600}>
            Analyzing sales performance...
          </Typography>
        </Box>
      )}

      {/* EMPTY STATE */}

      {!loading && !error && !hasData && (
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px dashed",
            borderColor: "divider",
            py: 7,
            textAlign: "center",
          }}
        >
          <Assessment
            sx={{
              fontSize: 55,
              color: "text.disabled",
              mb: 1,
            }}
          />

          <Typography variant="h6" fontWeight={800}>
            No Sales Data Found
          </Typography>

          <Typography color="text.secondary" variant="body2" mt={1}>
            Try changing your date range or division filters.
          </Typography>
        </Card>
      )}

      {/* DASHBOARD CONTENT */}

      {!loading && !error && hasData && (
        <>
          {/* KPI CARDS */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(4, 1fr)",
              },
              gap: 2,
              mb: 3,
            }}
          >
            <KpiCard
              title="Expected Sales"
              value={summary.expectedSales}
              subtitle={`Previous: ${formatCompactCurrency(summary.previousSales)}`}
              icon={<CurrencyRupee />}
              color={COLORS.primary}
              growth={summary.salesGrowth}
              isCurrency
            />

            <KpiCard
              title="Total Orders"
              value={summary.totalOrders}
              subtitle={`${formatNumber(summary.totalSalesItems)} sales items`}
              icon={<ReceiptLong />}
              color={COLORS.cyan}
              growth={summary.orderGrowth}
            />

            <KpiCard
              title="Ordered Quantity"
              value={summary.orderedQty}
              subtitle="Total ordered meters"
              icon={<Inventory2 />}
              color={COLORS.secondary}
            />

            <KpiCard
              title="Dispatched Quantity"
              value={summary.dispatchedQty}
              subtitle="Total dispatched meters"
              icon={<LocalShipping />}
              color={COLORS.green}
            />
          </Box>

          {/* SALES TREND CHART */}

          <Box sx={{ mb: 3 }}>
            <ChartCard
              title="Sales Performance"
              subtitle="Current period vs immediately previous period"
              action={
                <Chip
                  size="small"
                  label={filters.period}
                  color="primary"
                  variant="outlined"
                />
              }
            >
              <Box sx={{ width: "100%", height: 340, minWidth: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={salesChartData}
                    margin={{
                      top: 15,
                      right: 15,
                      left: 5,
                      bottom: 5,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="currentSalesGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={COLORS.primary}
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor={COLORS.primary}
                          stopOpacity={0.01}
                        />
                      </linearGradient>

                      <linearGradient
                        id="previousSalesGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={COLORS.orange}
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="95%"
                          stopColor={COLORS.orange}
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E2E8F0"
                    />

                    <XAxis
                      dataKey="period"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={20}
                    />

                    <YAxis
                      tickFormatter={formatCompactCurrency}
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={75}
                    />

                    <RechartsTooltip
                      content={<SalesChartTooltip />}
                    />

                    <Legend
                      verticalAlign="top"
                      height={40}
                    />

                    <Area
                      type="monotone"
                      dataKey="currentSales"
                      name="Current Sales"
                      stroke={COLORS.primary}
                      strokeWidth={3}
                      fill="url(#currentSalesGradient)"
                      activeDot={{ r: 6 }}
                    />

                    <Area
                      type="monotone"
                      dataKey="previousSales"
                      name="Previous Period Sales"
                      stroke={COLORS.orange}
                      strokeWidth={2.5}
                      strokeDasharray="6 4"
                      fill="url(#previousSalesGradient)"
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </ChartCard>
          </Box>

          {/* QUANTITY + DISTRIBUTION */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "1.7fr 1fr",
              },
              gap: 2,
              mb: 3,
            }}
          >
            {/* QUANTITY BAR CHART */}

            <ChartCard
              title="Quantity Performance"
              subtitle="Ordered, dispatched, cancelled and pending meters"
            >
              <Box sx={{ width: "100%", height: 330, minWidth: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={quantityChartData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E2E8F0"
                    />

                    <XAxis
                      dataKey="period"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      tickFormatter={formatNumber}
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={65}
                    />

                    <RechartsTooltip
                      content={<SalesChartTooltip />}
                    />

                    <Legend verticalAlign="top" height={40} />

                    <Bar
                      dataKey="ordered"
                      name="Ordered"
                      fill={COLORS.primary}
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="dispatched"
                      name="Dispatched"
                      fill={COLORS.green}
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="cancelled"
                      name="Cancelled"
                      fill={COLORS.red}
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="pending"
                      name="Pending"
                      fill={COLORS.orange}
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </ChartCard>

            {/* QUANTITY DONUT */}

            <ChartCard
              title="Quantity Distribution"
              subtitle="Overall quantity status"
            >
              {quantityDistribution.length > 0 ? (
                <>
                  <Box
                    sx={{
                      width: "100%",
                      height: 250,
                      position: "relative",
                    }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={quantityDistribution}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={4}
                          cornerRadius={5}
                        >
                          {quantityDistribution.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={entry.color}
                              stroke="none"
                            />
                          ))}
                        </Pie>

                        <RechartsTooltip
                          formatter={(value) => [
                            `${formatNumber(value)} m`,
                            "Quantity",
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    <Box
                      sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        textAlign: "center",
                        pointerEvents: "none",
                      }}
                    >
                      <Typography
                        variant="h5"
                        fontWeight={900}
                      >
                        {formatCompactCurrency(
                          summary.orderedQty
                        ).replace("₹", "")}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Ordered meters
                      </Typography>
                    </Box>
                  </Box>

                  <Stack spacing={1.5}>
                    {quantityDistribution.map((item) => {
                      const percentage =
                        summary.orderedQty > 0
                          ? (item.value / summary.orderedQty) * 100
                          : 0;

                      return (
                        <Box key={item.name}>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            mb={0.6}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                            >
                              <Box
                                sx={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: "50%",
                                  bgcolor: item.color,
                                }}
                              />

                              <Typography
                                variant="body2"
                                fontWeight={600}
                              >
                                {item.name}
                              </Typography>
                            </Stack>

                            <Typography
                              variant="body2"
                              fontWeight={800}
                            >
                              {percentage.toFixed(1)}%
                            </Typography>
                          </Stack>

                          <Box
                            sx={{
                              height: 7,
                              bgcolor: "action.hover",
                              borderRadius: 5,
                              overflow: "hidden",
                            }}
                          >
                            <Box
                              sx={{
                                height: "100%",
                                width: `${Math.min(percentage, 100)}%`,
                                bgcolor: item.color,
                                borderRadius: 5,
                              }}
                            />
                          </Box>
                        </Box>
                      );
                    })}
                  </Stack>
                </>
              ) : (
                <Box
                  sx={{
                    height: 280,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography color="text.secondary">
                    No quantity distribution available.
                  </Typography>
                </Box>
              )}
            </ChartCard>
          </Box>

          {/* PERIOD-WISE TABLE */}

          <ChartCard
            title="Period-wise Sales Details"
            subtitle="Detailed current and previous period comparison"
          >
            <Box sx={{ overflowX: "auto" }}>
              <Box
                component="table"
                sx={{
                  width: "100%",
                  minWidth: 850,
                  borderCollapse: "collapse",
                  "& th": {
                    bgcolor: "action.hover",
                    fontSize: 12,
                    fontWeight: 800,
                    color: "text.secondary",
                    p: 1.5,
                    textAlign: "left",
                    whiteSpace: "nowrap",
                  },
                  "& td": {
                    p: 1.5,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    fontSize: 13,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Orders</th>
                    <th>Expected Sales</th>
                    <th>Previous Sales</th>
                    <th>Growth</th>
                    <th>Ordered Qty</th>
                    <th>Dispatched Qty</th>
                    <th>Pending Qty</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, index) => {
                    const currentSales = getValue(row.expected_sales);
                    const previousSales = getValue(
                      row.previous_expected_sales
                    );

                    const growth =
                      previousSales > 0
                        ? ((currentSales - previousSales) /
                            previousSales) *
                          100
                        : null;

                    return (
                      <tr key={row.period_start || index}>
                        <td>
                          <Typography fontWeight={800} fontSize={13}>
                            {getPeriodLabel(
                              row.period_start,
                              appliedFilters.period
                            )}
                          </Typography>
                        </td>

                        <td>{formatNumber(row.total_orders)}</td>

                        <td>
                          <Typography
                            fontWeight={800}
                            color="primary.main"
                          >
                            {formatCurrency(currentSales)}
                          </Typography>
                        </td>

                        <td>
                          {previousSales > 0
                            ? formatCurrency(previousSales)
                            : "—"}
                        </td>

                        <td>
                          {growth === null ? (
                            "—"
                          ) : (
                            <Chip
                              size="small"
                              icon={
                                growth >= 0 ? (
                                  <TrendingUp />
                                ) : (
                                  <TrendingDown />
                                )
                              }
                              label={`${growth >= 0 ? "+" : ""}${growth.toFixed(2)}%`}
                              color={growth >= 0 ? "success" : "error"}
                              variant="outlined"
                            />
                          )}
                        </td>

                        <td>{formatNumber(row.ordered_qty)} m</td>

                        <td>
                          <Typography
                            color="success.main"
                            fontWeight={700}
                          >
                            {formatNumber(row.dispatched_qty)} m
                          </Typography>
                        </td>

                        <td>
                          <Typography
                            color="warning.main"
                            fontWeight={700}
                          >
                            {formatNumber(row.pending_dispatch_qty)} m
                          </Typography>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Box>
            </Box>
          </ChartCard>
        </>
      )}
    </Box>
  );
};

export default SalesTrendsPage;
