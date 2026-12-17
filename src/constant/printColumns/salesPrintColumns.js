export const salesOrderColumns = [
  { key: "so_no", label: "SO No" },
  { key: "order_date", label: "Date" },
  { key: "skucode", label: "SKU Code" },
  { key: "customer", label: "Customer" },
  { key: "product_name", label: "Product" },
  { key: "shipping_location", label: "Shipping Location" },
  { key: "billing_location", label: "Billing Location" },
  { key: "route", label: "Route" },

  { key: "division", label: "Division" },
  { key: "qty", label: "SO Qty" },

  {
    key: "rate",
    label: "Std Rate",
    render: (value) => `₹ ${Number(value || 0).toFixed(2)}`,
  },

  {
    key: "rateadjustment",
    label: "Adjustment",
    render: (value) => `₹ ${Number(value || 0).toFixed(2)}`,
  },

  {
    key: "finalrate",
    label: "Final Rate",
    render: (value) => `₹ ${Number(value || 0).toFixed(2)}`,
  },

  { key: "unit", label: "Unit" },
  { key: "production_qty", label: "Production" },
  { key: "order_received_by", label: "Order By" },
];