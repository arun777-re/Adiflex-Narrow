
import { useMemo, useState } from "react";
import {
  Box,
  CircularProgress,
  Grid,
  Typography,
  Pagination,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";

import SalesOrderCard from "./SalesOrderCard";
import CancelSalesOrderDialog from "./CancelSalesOrderDialog";

import {
  cancelSalesOrder,
  fetchSalesOrders,
  clearCancellationState
} from "../../redux/slices/salesOrderSlice.jsx";

const SalesOrderCards = ({
  rows = [],
  loading = false,
  onEdit,
}) => {
  const dispatch = useDispatch();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const cancellationLoading = useSelector(
    (state) => state.salesOrder?.loading
  );

  const totalPages = Math.ceil(rows.length / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;

    return rows.slice(startIndex, startIndex + rowsPerPage);
  }, [rows, page, rowsPerPage]);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(Number(event.target.value));
    setPage(1);
  };

  const handleCancelClick = (row) => {
    setSelectedOrder(row);
  };

  const handleCloseDialog = () => {
    if (cancellationLoading) return;

    setSelectedOrder(null);
    dispatch(clearCancellationState());
  };

const handleConfirmCancellation = async (payload) => {
  console.log("PARENT PAYLOAD:", payload);

  try {
    const result = await dispatch(
      cancelSalesOrder(payload)
    ).unwrap();

    toast.success(
      result?.message || "Cancellation request submitted"
    );

    setSelectedOrder(null);
    dispatch(fetchSalesOrders());

  } catch (error) {
    console.error("CANCELLATION ERROR:", error);
    toast.error(
      typeof error === "string" ? error : "Cancellation failed"
    );
  }
};
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={5}>
        <CircularProgress />
      </Box>
    );
  }

  if (!rows.length) {
    return (
      <Typography textAlign="center" py={5} color="text.secondary">
        No Sales Orders Found
      </Typography>
    );
  }

  return (
    <>
      <Grid container spacing={2}>
        {paginatedRows.map((row, index) => (
          <Grid
            item
            key={`${row.so_no}-${row.product_name}-${index}`}
            xs={12}
            sm={6}
            lg={4}
          >
            <SalesOrderCard
              row={row}
              onEdit={onEdit}
              onCancel={handleCancelClick}
            />
          </Grid>
        ))}
      </Grid>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems="center"
        spacing={2}
        mt={3}
      >
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Rows</InputLabel>
          <Select
            value={rowsPerPage}
            label="Rows"
            onChange={handleRowsPerPageChange}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </FormControl>

        <Pagination
          count={totalPages}
          page={page}
          onChange={handlePageChange}
          color="primary"
        />

        <Typography variant="body2" color="text.secondary">
          Total Orders: {rows.length}
        </Typography>
      </Stack>

      <CancelSalesOrderDialog
        open={Boolean(selectedOrder)}
        row={selectedOrder}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmCancellation}
        loading={Boolean(cancellationLoading)}
      />
    </>
  );
};

export default SalesOrderCards;
