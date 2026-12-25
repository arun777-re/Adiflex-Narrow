import { getCurrentProcess } from "../productionProcess";

export const productionPrintColumns = [
  {
    key: "so_no",
    label: "SO No",
  },
  {
    key: "cycle_id",
    label: "Cycle ID",
  },
  {
    key: "customer",
    label: "Customer",
  },
  {
    key: "product_name",
    label: "Product",
  },
  {
    key: "commited_date",
    label: "Committed Date",
  },
  {
    key: "production_target_qty",
    label: "Target Qty",
  },
  {
    key: "total_production_qty",
    label: "Production Qty",
  },
  {
    key: "division",
    label: "Division",
  },
  {
    key: "currentProcess",
    label: "Current Process",
    render: (_, row) => {
      const process = getCurrentProcess(row);
      return process.label;
    },
  },
  {
    key: "production_status",
    label: "Status",
    render: (_, row) => {
      const process = getCurrentProcess(row);
      return process.status;
    },
  },
];