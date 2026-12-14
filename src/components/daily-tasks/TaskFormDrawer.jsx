import React from "react";

import {
  Drawer,
  Box,
  Typography,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Divider,
  Stack,
  CircularProgress,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";

import ScheduleFields from "./ScheduleFields";

import { TASK_TYPE, SCHEDULE_TYPE } from "../../constant/taskConstants.js";

const TaskFormDrawer = ({
  open,
  onClose,
  form,
  handleChange,
  handleTaskTypeChange,
  handleSubmit,
  employeeOptions = [],
  isEditing = false,
  loading = false,
}) => {
  const isDailyTask = form.taskType === TASK_TYPE.DAILY;
  const isDelegationTask = form.taskType === TASK_TYPE.DELEGATION;

  const handleFormSubmit = (event) => {
    event.preventDefault();
    handleSubmit();
  };
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 480 },
          maxWidth: "100%",
        },
      }}
    >
      <Box
        component="form"
        onSubmit={handleFormSubmit}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          p={2.5}
        >
          <Box>
            <Typography variant="h6" fontWeight={700}>
              {isEditing ? "Edit Task" : "Create New Task"}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Configure task details and schedule.
            </Typography>
          </Box>

          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider />

        {/* Form Fields */}
        <Box flex={1} overflow="auto" p={2.5}>
          <Stack spacing={2.5}>
            {/* Task Type */}
            <TextField
              select
              fullWidth
              size="small"
              label="Task Type"
              value={form.taskType}
              onChange={(event) => handleTaskTypeChange(event.target.value)}
              disabled={isEditing}
              required
            >
              <MenuItem value={TASK_TYPE.DAILY}>Daily Task</MenuItem>

              <MenuItem value={TASK_TYPE.DELEGATION}>Delegation Task</MenuItem>
            </TextField>

            {/* Description */}
            <TextField
              fullWidth
              multiline
              minRows={3}
              size="small"
              label="Task Description"
              value={form.description}
              onChange={(event) =>
                handleChange("description", event.target.value)
              }
              required
            />

            {/* Employee */}
            <TextField
              select
              fullWidth
              size="small"
              label="Assigned To"
              value={form.assignedTo || ""}
              onChange={(event) => {
                const userId = event.target.value;

                const selectedEmployee = employeeOptions.find(
                  (employee) => String(employee.value) === String(userId),
                );

                console.log("Selected:", selectedEmployee);

                handleChange("assignedTo", userId);
                handleChange("department", selectedEmployee?.department || "");
              }}
              required
            >
              {employeeOptions.map((employee) => (
                <MenuItem key={employee.value} value={employee.value}>
                  {employee.label}
                </MenuItem>
              ))}
            </TextField>

            {/* Department */}
            <TextField
              fullWidth
              size="small"
              label="Department"
              value={form.department || ""}
              slotProps={{
                readOnly: true,
              }}
            />

            {/* Delegation Due Date */}
            {isDelegationTask && (
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Due Date"
                value={form.dueDate || ""}
                onChange={(event) =>
                  handleChange("dueDate", event.target.value)
                }
                InputLabelProps={{
                  shrink: true,
                }}
                required
              />
            )}

            {/* Recurring Schedule */}
            {isDailyTask && (
              <>
                <Divider />

                <Box>
                  <Typography variant="subtitle1" fontWeight={700} mb={1.5}>
                    Task Schedule
                  </Typography>

                  <ScheduleFields
                    scheduleType={form.scheduleType || SCHEDULE_TYPE.DAILY}
                    scheduleDays={form.scheduleDays || []}
                    scheduleDates={form.scheduleDates || []}
                    onChange={handleChange}
                  />
                </Box>
              </>
            )}
          </Stack>
        </Box>

        <Divider />

        {/* Footer */}
        <Box p={2.5}>
          <Stack direction="row" spacing={1.5}>
            <Button
              fullWidth
              variant="outlined"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              fullWidth
              type="submit"
              variant="contained"
              startIcon={
                loading ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <SaveIcon />
                )
              }
              disabled={loading}
            >
              {isEditing ? "Update Task" : "Create Task"}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Drawer>
  );
};

export default TaskFormDrawer;
