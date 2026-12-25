
import React from "react";
import { Box, Chip, IconButton, Tooltip } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import {
  formatDate,
  isTaskActive,
  getScheduleLabel,
} from "../../utils/taskHelpers.js";

const TasksTable = ({
  rows = [],
  loading = false,
  onEdit,
  onDelete,
  deletingTaskId
}) => {
  const columns = [
    {
      field: "taskId",
      headerName: "Task ID",
      width: 90,
    },
    {
      field: "taskType",
      headerName: "Task Type",
      width: 150,
      renderCell: (params) => (
        <Chip
          size="small"
          label={
            params.row.taskType === "delegation_task"
              ? "Delegation"
              : "Daily Task"
          }
          color={
            params.row.taskType === "delegation_task"
              ? "warning"
              : "primary"
          }
          variant="outlined"
        />
      ),
    },
    {
      field: "description",
      headerName: "Description",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "assignedTo",
      headerName: "Assigned To",
      flex: 1,
      minWidth: 150,
    },
    {
      field: "department",
      headerName: "Department",
      width: 140,
    },
    {
      field: "schedule",
      headerName: "Schedule",
      width: 180,
      renderCell: (params) => (
        <Chip
          size="small"
          label={
            params.row.taskType === "delegation_task"
              ? "One Time"
              : getScheduleLabel(params.row)
          }
          variant="outlined"
        />
      ),
    },
    {
      field: "dueDate",
      headerName: "Due Date",
      width: 120,
      valueGetter: (value) => formatDate(value),
    },
    {
      field: "isActive",
      headerName: "Status",
      width: 110,
      renderCell: (params) => {
        const active = isTaskActive(params.row.isActive);

        return (
          <Chip
            size="small"
            label={active ? "Active" : "Inactive"}
            color={active ? "success" : "default"}
          />
        );
      },
    },
    {
      field: "createdAt",
      headerName: "Created At",
      width: 130,
      valueGetter: (value) => formatDate(value),
    },
{
  field: "actions",
  headerName: "Actions",
  width: 120,
  sortable: false,
  filterable: false,
  renderCell: (params) => (
    <>
      <Tooltip title="Edit Task">
        <IconButton
          size="small"
          color="primary"
          onClick={() => onEdit?.(params.row)}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Tooltip title="Delete Task">
        <span>
          <IconButton
            size="small"
            color="error"
            disabled={deletingTaskId === String(params.row.id)}
            onClick={() => onDelete?.(params.row)}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </>
  ),
},
  ];

  return (
    <Box sx={{ width: "100%", height: 600 }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        getRowId={(row) => row.id}
        pageSizeOptions={[10, 25, 50]}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 10,
              page: 0,
            },
          },
        }}
        disableRowSelectionOnClick
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: "action.hover",
          },
        }}
      />
    </Box>
  );
};

export default TasksTable;
