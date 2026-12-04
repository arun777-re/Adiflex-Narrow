
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Divider,
  Stack,
  Alert,
  TextField,
} from "@mui/material";

const CancelSalesOrderDialog = ({
  open,
  row,
  onClose,
  onConfirm,
  loading = false,
}) => {
  const [cancelledQtyMeter, setCancelledQtyMeter] = useState("");
  const [reasonCode, setReasonCode] = useState("");
  const [reason, setReason] = useState("");
  const [remarks, setRemarks] = useState("");
  const [cancelledBy, setCancelledBy] = useState("");

  useEffect(() => {
    if (open) {
      setCancelledQtyMeter("");
      setReasonCode("");
      setReason("");
      setRemarks("");
    }
  }, [open, row]);

  if (!row) return null;

  const orderQty = Number(
    row.quantity || row.so_qty_in_meter || row.qty || 0
  );

  const dispatchedQty = Number(row.dispatched_qty || 0);
  const manufacturedQty = Number(row.manufactured_qty || 0);

const handleConfirm = () => {
  const payload = {
    sales_items_id: row.sales_items_id,

    cancellationType:
      Number(cancelledQtyMeter) === orderQty ? "FULL" : "PARTIAL",

    reasonCode: reasonCode.trim(),
    reason: reason.trim(),
    remarks: remarks.trim(),

    items: [
      {
        salesItemId: Number(row.sales_items_id),
        cancelledQtyMeter: Number(cancelledQtyMeter),
        salesOrderId: Number(row.id),
        cancelled_by: cancelledBy.trim().toUpperCase(),
      },
    ],
  };

  console.log("CANCELLATION REQUEST PAYLOAD:", payload);

  onConfirm(payload);
};

  const isValid =
    Number(cancelledQtyMeter) > 0 &&
    Number.isFinite(Number(cancelledQtyMeter)) &&
    reasonCode.trim() !== "" &&
    reason.trim() !== "";

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ fontWeight: 700, color: "error.main" }}>
        Cancel Sales Order
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Alert severity="warning">
            Please review the Sales Order details before confirming
            cancellation.
          </Alert>

          <Box>
            <Typography variant="body2" color="text.secondary">
              Sales Order No.
            </Typography>
            <Typography fontWeight={700}>
              {row.so_no || "-"}
            </Typography>
          </Box>

          <Divider />

          <Box>
            <Typography variant="body2" color="text.secondary">
              Customer
            </Typography>
            <Typography fontWeight={600}>
              {row.customer_name || row.customer || "-"}
            </Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary">
              Product
            </Typography>
            <Typography fontWeight={600}>
              {row.product_name || "-"}
            </Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary">
              SKU Code
            </Typography>
            <Typography fontWeight={600}>
              {row.skucode || row.sku_code || "-"}
            </Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary">
              Order Quantity
            </Typography>
            <Typography fontWeight={600}>
              {orderQty.toLocaleString("en-IN")} Meter
            </Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary">
              Dispatched Quantity
            </Typography>
            <Typography fontWeight={600}>
              {dispatchedQty.toLocaleString("en-IN")} Meter
            </Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="text.secondary">
              Manufactured Quantity
            </Typography>
            <Typography fontWeight={600}>
              {manufacturedQty.toLocaleString("en-IN")} Meter
            </Typography>
          </Box>

          <Divider />

          <TextField
            label="Cancellation Quantity (Meter)"
            type="number"
            fullWidth
            required
            value={cancelledQtyMeter}
            onChange={(e) => setCancelledQtyMeter(e.target.value)}
            inputProps={{ min: 0, step: "0.01" }}
            disabled={loading}
          />

          <TextField
            label="Reason Code"
            fullWidth
            required
            value={reasonCode}
            onChange={(e) => setReasonCode(e.target.value)}
            placeholder="e.g. CUSTOMER_REQUEST"
            disabled={loading}
          />

          <TextField
            label="Cancellation Reason"
            fullWidth
            required
            multiline
            minRows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter cancellation reason"
            disabled={loading}
          />
          <TextField
            label="Cancelled By"
            fullWidth
            required
            multiline
            minRows={2}
            value={cancelledBy}
            onChange={(e) => setCancelledBy(e.target.value)}
            placeholder="Enter name of the person cancelling the order"
            disabled={loading}
          />

          <TextField
            label="Remarks (Optional)"
            fullWidth
            multiline
            minRows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            disabled={loading}
          />

          <Alert severity="info">
            <Typography variant="body2">
              <strong>Important:</strong>
            </Typography>

            <Typography variant="body2" sx={{ mt: 1 }}>
              • Unstarted production cycles and unallocated production
              balance will be cancelled.
            </Typography>

            <Typography variant="body2" sx={{ mt: 1 }}>
              • Already-started production cycles will continue to
              completion and will be converted to INTERNAL production.
            </Typography>

            <Typography variant="body2" sx={{ mt: 1 }}>
              • Existing production, dispatch and wastage history
              will remain unchanged.
            </Typography>
          </Alert>

          <Typography color="error" fontWeight={600}>
            Are you sure you want to cancel this quantity?
          </Typography>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          disabled={loading}
          color="inherit"
        >
          Close
        </Button>

        <Button
          variant="contained"
          color="error"
          onClick={handleConfirm}
          disabled={loading || !isValid}
        >
          {loading ? "Cancelling..." : "Confirm Cancellation"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CancelSalesOrderDialog;