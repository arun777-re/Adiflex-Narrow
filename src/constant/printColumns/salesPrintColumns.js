export const salesOrderColumns = [
  { key: "so_no", label: "SO No" },
  { key: "order_date", label: "Date" },
  { key: "skucode", label: "SKU Code" },
  { key: "customer", label: "Customer" },
  { key: "product_name", label: "Product" },
   { key: "so_qty", label: "SO Qty" },
  { key: "unit", label: "Unit" },
  { key: "shipping_location", label: "Shipping Location" },
  { key: "billing_location", label: "Billing Location" },
 
  {
    key: "finalrate",
    label: "Final Rate",
    render: (value) => `₹ ${Number(value || 0).toFixed(2)}`,
  },
  { key: "production_qty", label: "Production(mtr)" },
];