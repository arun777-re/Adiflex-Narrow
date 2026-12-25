
import { memo, useCallback, useEffect, useMemo, useState } from "react";

import { Box } from "@mui/material";

import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import {
  createDailyTask,
  updateDailyTask,
  fetchDailyTasks,
  deleteTask
} from "../../../redux/slices/dailyTask.slice.jsx";

import { getAllUsersData } from "../../../redux/slices/authSlices.jsx";

import ViewScoreOfEmployes from "./ViewScoreOfEmployes.jsx";
import AllEmployeesPerformanceReport from "./AllEmployeesPerformanceReport.jsx";

import TaskManagementHeader from "../../../components/daily-tasks/TaskManagementHeader.jsx";
import TaskStatsCards from "../../../components/daily-tasks/TaskStatsCards";
import TasksTable from "../../../components/daily-tasks/TasksTable";
import TaskFormDrawer from "../../../components/daily-tasks/TaskFormDrawer";

import {
  TASK_TYPE,
  SCHEDULE_TYPE,
  INITIAL_FORM,
} from "../../../constant/taskConstants.js";

import { isTaskActive } from "../../../utils/taskHelpers.js";

const DailyTaskAdmin = () => {
  const dispatch = useDispatch();

  // Redux state
  const {
    tasks = [],
    loading = false,
    creating = false,
    updating = false,
  } = useSelector((state) => state.dailyTask || {});

  const users = useSelector((state) => state.auth?.users || []);

  // Local state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [viewScore, setViewScore] = useState(false);
  const [viewAllScore, setViewAllScore] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  const isSaving = submitting || creating || updating;

  // Initial data fetching
  useEffect(() => {
    dispatch(fetchDailyTasks());
    dispatch(getAllUsersData());
  }, [dispatch]);

  // Employee options
const employees = useMemo(() => {
  if (!Array.isArray(users)) return [];

  return users.map((user) => ({
    value: String(user.user_id),
    label: `${user.name} (${user.user_id})`,
    department: user.department,
  }));
}, [users]);

  // Statistics
  const totalTasks = Array.isArray(tasks) ? tasks.length : 0;

  const activeTasks = useMemo(
    () =>
      tasks.filter((task) =>
        isTaskActive(task.is_active ?? task.active)
      ).length,
    [tasks]
  );

  const inactiveTasks = totalTasks - activeTasks;

  // Generic form change
  const handleChange = useCallback((field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  // Task type change
  const handleTaskTypeChange = useCallback((taskType) => {
    setForm((prev) => ({
      ...prev,
      taskType,
      dueDate:
        taskType === TASK_TYPE.DAILY ? "" : prev.dueDate,
      scheduleType: SCHEDULE_TYPE.DAILY,
      scheduleDays: [],
      scheduleDates: [],
    }));
  }, []);

const handleDeleteTask = useCallback(
  async (task) => {
    const taskId = task.id;
console.log("tasksksksksk",task.id)
    if (!taskId) {
      toast.error("Task ID is missing");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete this task?\n\n${task.description}`
    );

    if (!confirmed) return;

    try {
      setDeletingTaskId(String(taskId));

      await dispatch(deleteTask({ taskId })).unwrap();

      toast.success("Task deleted successfully");
    } catch (error) {
      console.error("Delete task error:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to delete task"
      );
    } finally {
      setDeletingTaskId(null);
    }
  },
  [dispatch]
);

  // Open create drawer
  const handleOpenCreate = useCallback(() => {
    setEditingTask(null);
    setForm({ ...INITIAL_FORM });
    setDrawerOpen(true);
  }, []);

  // Open edit drawer
  const handleOpenEdit = useCallback((task) => {
    setEditingTask(task);

    setForm({
      taskType: task.task_type || TASK_TYPE.DAILY,
      description: task.description || "",
      assignedTo: task.user_id || task.assignedTo || "",
      department: task.department || "",
      dueDate: task.due_date
        ? String(task.due_date).slice(0, 10)
        : "",

      scheduleType:
        task.schedule_type || SCHEDULE_TYPE.DAILY,

      scheduleDays: Array.isArray(task.schedule_days)
        ? task.schedule_days.map(Number)
        : [],

      scheduleDates: Array.isArray(task.schedule_dates)
        ? task.schedule_dates.map(Number)
        : [],

      task_id: task.id,
    });

    setDrawerOpen(true);
  }, []);

  // Close drawer
  const handleCloseDrawer = useCallback(() => {
    if (isSaving) return;

    setDrawerOpen(false);
    setEditingTask(null);
    setForm({ ...INITIAL_FORM });
  }, [isSaving]);

  // Form submit
  const handleSubmit = useCallback(async () => {
    if (isSaving) return;

    const description = form.description.trim();

    if (!description) {
      toast.error("Description is required");
      return;
    }

    if (!form.assignedTo) {
      toast.error("Please select an employee");
      return;
    }

    if (!form.department) {
      toast.error("Department is required");
      return;
    }

    if (
      form.taskType === TASK_TYPE.DELEGATION &&
      !form.dueDate
    ) {
      toast.error("Due date is required for delegation task");
      return;
    }

    if (
      form.taskType === TASK_TYPE.DAILY &&
      form.scheduleType === SCHEDULE_TYPE.WEEKLY &&
      (!form.scheduleDays || form.scheduleDays.length === 0)
    ) {
      toast.error("Please select at least one weekday");
      return;
    }

    if (
      form.taskType === TASK_TYPE.DAILY &&
      form.scheduleType === SCHEDULE_TYPE.MONTHLY &&
      (!form.scheduleDates || form.scheduleDates.length === 0)
    ) {
      toast.error("Please select at least one monthly date");
      return;
    }

    const taskData = {
      description,
      department: form.department,
      task_type: form.taskType,
      due_date:
        form.taskType === TASK_TYPE.DELEGATION
          ? form.dueDate
          : null,
      user_id: form.assignedTo,

      schedule_type:
        form.taskType === TASK_TYPE.DAILY
          ? form.scheduleType
          : SCHEDULE_TYPE.DAILY,

      schedule_days:
        form.taskType === TASK_TYPE.DAILY &&
        form.scheduleType === SCHEDULE_TYPE.WEEKLY
          ? form.scheduleDays.map(Number)
          : [],

      schedule_dates:
        form.taskType === TASK_TYPE.DAILY &&
        form.scheduleType === SCHEDULE_TYPE.MONTHLY
          ? form.scheduleDates.map(Number)
          : [],
    };

    try {
      setSubmitting(true);

      if (editingTask) {
        const taskId = editingTask.id ?? editingTask.taskId;

        if (!taskId) {
          throw new Error("Task ID is missing");
        }

        await dispatch(
          updateDailyTask({
            taskId,
            taskData,
          })
        ).unwrap();

        toast.success("Task updated successfully");
      } else {
        await dispatch(createDailyTask(taskData)).unwrap();

        toast.success("Task created successfully");
      }

      await dispatch(fetchDailyTasks()).unwrap();

      setDrawerOpen(false);
      setEditingTask(null);
      setForm({ ...INITIAL_FORM });
    } catch (error) {
      console.error("Task submit error:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to save task"
      );
    } finally {
      setSubmitting(false);
    }
  }, [dispatch, editingTask, form, isSaving]);

  // Normalize rows for table
  const rows = useMemo(() => {
    if (!Array.isArray(tasks)) return [];

    return tasks.map((task) => ({
      ...task,

      id: task.id ?? task.taskId,
      taskId: task.id ?? task.taskId,

      taskType: task.task_type ?? task.taskType,
      assignedTo: task.user_id ?? task.assignedTo,

      dueDate: task.due_date ?? task.dueDate,
      effectiveDueDate:
        task.effective_due_date ?? task.effectiveDueDate,

      isActive: task.is_active ?? task.active,

      createdAt: task.created_at ?? task.createdAt,

      schedule_type: task.schedule_type || SCHEDULE_TYPE.DAILY,
      schedule_days: task.schedule_days || [],
      schedule_dates: task.schedule_dates || [],
    }));
  }, [tasks]);

  // Score Card views
  if (viewScore) {
    return (
      <Box sx={{ p: 3 }}>
        <ViewScoreOfEmployes
          onBack={() => setViewScore(false)}
        />
      </Box>
    );
  }

  if (viewAllScore) {
    return (
      <Box sx={{ p: 3 }}>
        <AllEmployeesPerformanceReport
          onBack={() => setViewAllScore(false)}
        />
      </Box>
    );
  }

  // Main UI
  return (
    <Box sx={{ p: 3 }}>
      <TaskManagementHeader
        onCreateTask={handleOpenCreate}
        onOpenScoreCard={() => setViewScore(true)}
        onOpenAllScoreCard={() => setViewAllScore(true)}
      />

      <TaskStatsCards
        totalTasks={totalTasks}
        activeTasks={activeTasks}
        inactiveTasks={inactiveTasks}
      />

      <TasksTable
        rows={rows}
        loading={loading}
        onEdit={handleOpenEdit}
        deletingTaskId={deletingTaskId}
        onDelete={handleDeleteTask}
      />

      <TaskFormDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        form={form}
        handleChange={handleChange}
        handleTaskTypeChange={handleTaskTypeChange}
        handleSubmit={handleSubmit}
        employeeOptions={employees}
        isEditing={Boolean(editingTask)}
        loading={isSaving}
      />
    </Box>
  );
};

export default memo(DailyTaskAdmin);
