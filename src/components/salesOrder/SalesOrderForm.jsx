import React, { useEffect, useRef } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import toast from "react-hot-toast";

import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";

import { useForm, useFieldArray, Controller } from "react-hook-form";

import { useDispatch, useSelector } from "react-redux";

import { addSalesOrder } from "../../redux/slices/salesOrderSlice";

import { fetchProducts } from "../../redux/slices/productSlice";

import { fetchFGAvailableQty } from "../../redux/slices/fgSlice";

const SalesOrderForm = () => {
  const dispatch = useDispatch();

  const isLoading = useRef(false);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const { user, loading } = useSelector((state) => state.auth);

  const { allproducts } = useSelector((state) => state.product);

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      customer: "",
      ordertype: "",
      shippinglocation: "",
      billinglocation: "",
      freight: false,
      jobWork: false,
      orderReceivedBy: user?.user?.name || "",
      route: "",
      partyPO: "",
      remarks: "",
      products: [
        {
          product: "",

          skucode: "",
          division: "",
          qty: "",
          rate: "",
          rateadjustment: 0,
          finalrate: 0,

          unit: "Meter",

          openingFgQty: 0,

          productionQty: 0,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,

    name: "products",
  });

  const products = watch("products");
  const orderType = watch("ordertype");

  // PRODUCTION QTY CALCULATION

  useEffect(() => {
    products?.forEach((item, index) => {
      const productionQty =
        (Number(item.qty) || 0) - (Number(item.openingFgQty) || 0);

      setValue(
        `products.${index}.productionQty`,

        productionQty > 0 ? productionQty : 0,
      );
    });
  }, [products, setValue]);

  const onSubmit = async (data) => {
    if (isLoading.current) {
      toast.loading("Request already in Process");
      return;
    }
    isLoading.current = true;

    try {
      const payload = {
        ...data,

        orderReceivedBy: data.orderReceivedBy,

        products: data.products.map((item) => ({
          ...item,

          qty: Number(item.qty),

          rate: Number(item.rate),
          rateadjustment: Number(item.rateadjustment),
          finalrate:
            (Number(item.rate) || 0) + (Number(item.rateadjustment) || 0),

          openingFgQty: Number(item.openingFgQty) || 0,

          productionQty: Number(item.productionQty),
        })),
      };

      const res = await dispatch(addSalesOrder(payload));

      if (res?.payload?.success) {
        toast.success("Sales Order Created");

        reset({
          date: new Date().toISOString().slice(0, 10),

          customer: "",

          ordertype: "",
          route: "",
          partyPO: "",
          shippinglocation: "",
          billinglocation: "",
          jobWork: false,
          freight: false,

          products: [
            {
              product: "",

              skucode: "",
              division: "",

              qty: "",

              rate: "",
              rateadjustment: 0,
              finalrate: 0,

              unit: "Meter",

              openingFgQty: 0,

              productionQty: 0,
            },
          ],
        });
      }
    } catch (error) {
      console.error("Sales Order Error:", error);
      toast.error(error?.message || "Failed to create Sales Order");
    } finally {
      isLoading.current = false;
    }
  };
  return (
    <Paper elevation={0}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        Create Sales Order
      </Typography>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
          {/* DATE */}

          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              type="date"
              label="Date"
              InputLabelProps={{
                shrink: true,
              }}
              error={!!errors.date}
              helperText={errors.date ? "Date is required" : ""}
              {...register("date", {
                required: true,
              })}
            />
          </Grid>

          {/* CUSTOMER */}

          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              fullWidth
              label="Customer"
              error={!!errors.customer}
              helperText={errors.customer ? "Customer is required" : ""}
              {...register("customer", {
                required: true,
              })}
            />
          </Grid>

          {/* ORDER TYPE */}

          <Grid size={{ xs: 12, md: 4 }}>
            <Controller
              name="ordertype"
              control={control}
              rules={{
                required: "Order Type is required",
              }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label="Order Type"
                  value={field.value || ""}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message || ""}
                >
                  <MenuItem value="">Select Order Type</MenuItem>

                  <MenuItem value="Customer">Customer</MenuItem>

                  <MenuItem value="Internal">Internal</MenuItem>
                </TextField>
              )}
            />
          </Grid>

          {/*Billing LOCATION */}

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Billing Location"
              error={!!errors.billinglocation}
              helperText={
                errors.billinglocation ? "Billing Location is required" : ""
              }
              {...register("billinglocation", {
                required: true,
              })}
            />
          </Grid>
          {/*Shipping LOCATION */}

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Shipping Location"
              error={!!errors.shippinglocation}
              helperText={
                errors.shippinglocation ? "Shipping Location is required" : ""
              }
              {...register("shippinglocation", {
                required: true,
              })}
            />
          </Grid>
          {/* ROUTE */}
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Route"
              error={!!errors.route}
              helperText={errors.route ? "Route is required" : ""}
              {...register("route", {
                required: "Route is required",
              })}
            />
          </Grid>

          {/* PARTY PO */}
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label="Party PO" {...register("partyPO")} />
          </Grid>

          {/* JOB WORK */}

          <Grid size={{ xs: 12, md: 6 }}>
            <FormControlLabel
              control={
                <Controller
                  name="jobWork"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={!!field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
              }
              label="Job Work Required"
            />
          </Grid>
          {/* IS FREIGHT */}

          <Grid size={{ xs: 12, md: 6 }}>
            <FormControlLabel
              control={
                <Controller
                  name="freight"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={!!field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
              }
              label="Freight (Optional)"
            />
          </Grid>

          <Grid size={12}>
            <Typography variant="h6" fontWeight={600} mt={2} mb={1}>
              Products
            </Typography>
          </Grid>

          {fields.map((field, index) => {
            const rate = watch(`products.${index}.rate`);
            const adjustment = watch(`products.${index}.rateadjustment`);
            return (
              <Grid
                container
                spacing={2}
                key={field.id}
                sx={{
                  mb: 2,
                  border: "1px solid #ddd",
                  borderRadius: 2,
                  p: 2,
                }}
              >
                {/* PRODUCT */}

                <Grid size={{ xs: 12, md: 3 }}>
                  <TextField
                    fullWidth
                    label="Product"
                    InputLabelProps={{
                      shrink: true,
                    }}
                    InputProps={{
                      readOnly: true,
                    }}
                    {...register(`products.${index}.product`, {
                      required: true,
                    })}
                  />
                </Grid>

                {/* DIVISION */}
                <Grid size={{ xs: 12, md: 2 }}>
                  <TextField
                    fullWidth
                    label="Division"
                    value={watch(`products.${index}.division`) || ""}
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                </Grid>

                {/* SKU */}
                <Grid size={{ xs: 12, md: 3 }}>
                  <Autocomplete
                    options={allproducts || []}
                    getOptionLabel={(option) => option?.skucode || ""}
                    isOptionEqualToValue={(option, value) =>
                      option?.skucode === value?.skucode
                    }
                    onChange={async (event, newValue) => {
                      console.log("🔥 SKU CHANGED:", newValue);
                      console.log("🔥 ORDER TYPE:", orderType);

                      // ==========================================
                      // SKU CLEAR
                      // ==========================================

                      if (!newValue) {
                        setValue(`products.${index}.skucode`, "");
                        setValue(`products.${index}.product`, "");
                        setValue(`products.${index}.rate`, "");
                        setValue(`products.${index}.rateadjustment`, 0);
                        setValue(`products.${index}.finalrate`, 0);
                        setValue(`products.${index}.division`, "");
                        setValue(`products.${index}.unit`, "Meter");
                        setValue(`products.${index}.openingFgQty`, 0);

                        return;
                      }

                      // ==========================================
                      // PRODUCT MASTER DATA
                      // ==========================================

                      setValue(`products.${index}.skucode`, newValue.skucode);

                      setValue(
                        `products.${index}.product`,
                        newValue.productName,
                      );

                      setValue(`products.${index}.rate`, newValue.rate);

                      setValue(`products.${index}.division`, newValue.division);

                      // DEFAULT UNIT
                      setValue(
                        `products.${index}.unit`,
                        newValue.unit || "METER",
                        {
                          shouldDirty: true,
                          shouldValidate: true,
                        },
                      );

                      // ==========================================
                      // FG CHECK
                      // ONLY CUSTOMER
                      // ==========================================

                      if (orderType === "Customer") {
                        console.log("🚀 CALLING FG API FOR:", newValue.sku);

                        try {
                          const result = await dispatch(
                            fetchFGAvailableQty(newValue.skucode),
                          ).unwrap();

                          console.log("✅ FG API RESPONSE:", result);

                          const availableQty =
                            Number(result?.availableQty) || 0;

                          console.log("📦 AVAILABLE FG:", availableQty);

                          setValue(
                            `products.${index}.openingFgQty`,
                            availableQty,
                            {
                              shouldDirty: true,
                              shouldValidate: true,
                            },
                          );
                        } catch (error) {
                          console.error("❌ FG FETCH FAILED:", error);

                          setValue(`products.${index}.openingFgQty`, 0);

                          toast.error(
                            typeof error === "string"
                              ? error
                              : "Unable to fetch FG stock",
                          );
                        }
                      } else {
                        console.log("ℹ️ INTERNAL ORDER - FG API SKIPPED");

                        setValue(`products.${index}.openingFgQty`, 0);
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="SKU Code"
                        error={!!errors.products?.[index]?.skucode}
                        helperText={
                          errors.products?.[index]?.skucode
                            ? "SKU Required"
                            : ""
                        }
                      />
                    )}
                  />
                </Grid>

                {/* QTY */}

                <Grid size={{ xs: 12, md: 1.5 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="SO Qty"
                    error={!!errors.products?.[index]?.qty}
                    {...register(`products.${index}.qty`, {
                      required: true,
                      min: 1,
                    })}
                  />
                </Grid>

                {/* RATE */}

                <Grid size={{ xs: 12, md: 1.5 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Rate"
                    InputLabelProps={{
                      shrink: true,
                    }}
                    InputProps={{
                      readOnly: true,
                    }}
                    {...register(`products.${index}.rate`, {
                      required: true,
                    })}
                  />
                </Grid>
                {/* RATE Adjustment */}

                <Grid size={{ xs: 12, md: 1.5 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Adjustment(+/-)"
                    InputLabelProps={{
                      shrink: true,
                    }}
                    inputProps={{
                      step: "0.01",
                    }}
                    {...register(`products.${index}.rateadjustment`, {
                      valueAsNumber: true,
                    })}
                  />
                </Grid>

                {/* final rate */}
                <Grid size={{ xs: 12, md: 1.5 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Final Rate"
                    value={(Number(rate) || 0) + (Number(adjustment) || 0)}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                </Grid>

                {/* OPENING FG */}
                <Grid size={{ xs: 12, md: 2 }}>
                  <Controller
                    name={`products.${index}.openingFgQty`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type="number"
                        label="Available FG (Meter)"
                        value={field.value ?? 0}
                        InputProps={{
                          readOnly: true,
                        }}
                      />
                    )}
                  />
                </Grid>

                {/* PRODUCTION */}

                <Grid size={{ xs: 12, md: 2 }}>
                  <TextField
                    fullWidth
                    label="Production Qty"
                    value={Math.max(
                      (Number(watch(`products.${index}.qty`)) || 0) -
                        (Number(watch(`products.${index}.openingFgQty`)) || 0),

                      0,
                    )}
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                </Grid>

                {/* UNIT */}

                <Grid size={{ xs: 12, md: 1.5 }}>
                  <TextField
                    select
                    fullWidth
                    label="Unit"
                    {...register(`products.${index}.unit`)}
                  >
                    {["METER", "ROLL", "KG"].map((item, index) => (
                      <MenuItem id={index} value={item}>
                        {item}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                {/* DELETE */}

                <Grid
                  size={{ xs: 12, md: 1 }}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <IconButton
                    color="error"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Grid>
              </Grid>
            );
          })}

          <Grid size={12}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                append({
                  product: "",

                  skucode: "",
                  division: "",

                  qty: "",

                  rate: "",
                  rateadjustment: 0,
                  finalrate: 0,

                  unit: "Meter",

                  openingFgQty: 0,

                  productionQty: 0,
                })
              }
            >
              Add Product
            </Button>
          </Grid>

          {/* RECEIVED BY */}

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Order Received By"
              error={!!errors.orderReceivedBy}
              helperText={
                errors.orderReceivedBy ? "Order Receivrd By is required" : ""
              }
              {...register("orderReceivedBy", {
                required: "Order Received By is required",
              })}
            />
          </Grid>
          {/* REMARKS */}

          <Grid size={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Remarks"
              placeholder="Enter order remarks..."
              inputProps={{ maxLength: 400 }}
              {...register("remarks", {
                maxLength: {
                  value: 400,
                  message: "Remarks cannot exceed 400 characters",
                },
              })}
              error={!!errors.remarks}
              helperText={errors.remarks?.message || "Maximum 400 characters"}
            />
          </Grid>
        </Grid>

        <Stack
          direction={{
            xs: "column",

            sm: "row",
          }}
          spacing={2}
          justifyContent="flex-end"
          mt={4}
        >
          <Button variant="outlined" onClick={() => reset()}>
            Reset
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              minWidth: 200,

              fontWeight: 600,
            }}
          >
            {loading ? "Saving..." : "Save Sales Order"}
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
};

export default SalesOrderForm;
