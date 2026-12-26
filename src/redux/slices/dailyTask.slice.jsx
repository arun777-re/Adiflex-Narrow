import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";

const API_URL = `${import.meta.env.VITE_API_URL}/daily-tasks`;

// =========================================================
// GET ALL DAILY / RECURRING TASKS
// =========================================================

export const fetchDailyTasks = createAsyncThunk(
  "dailyTask/fetchDailyTasks",
  async ({ taskType } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get(`${API_URL}/get`, {
        params: { taskType },
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch daily tasks",
      );
    }
  },
);

// =========================================================
// CREATE DAILY / RECURRING TASK
// =========================================================

export const createDailyTask = createAsyncThunk(
  "dailyTask/createDailyTask",
  async (taskData, { rejectWithValue }) => {
    try {
      const response = await api.post(`${API_URL}/create`, taskData);

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to create task",
      );
    }
  },
);

// =========================================================
// UPDATE DAILY / RECURRING TASK
// =========================================================

export const updateDailyTask = createAsyncThunk(
  "dailyTask/updateDailyTask",
  async ({ taskId, taskData }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`${API_URL}/update/${taskId}`, taskData);

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to update task",
      );
    }
  },
);

export const getDailyTaskEmployees = createAsyncThunk(
  "/daily-tasks/employees",
  async (userID, { rejectWithValue }) => {
    try {
      const response = await api.get("/daily-tasks/employee-gettasks", {
        params: { userID },
      });
      return response.data;
    } catch (error) {
      console.error("❌ getDailyTaskEmployees error:", error);

      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch employee daily tasks",
      );
    }
  },
);

export const completeDailyTasks = createAsyncThunk(
  "/daily-tasks/complete",
  async ({ taskId, userID }, { rejectWithValue }) => {
    try {
      const response = await api.post("/daily-tasks/complete-task", {
        taskId,
        userID,
      });

      return response.data;
    } catch (error) {
      console.error("❌ completeDailyTasks error:", error);

      return rejectWithValue(
        error.response?.data?.message || `Failed to complete daily task`,
      );
    }
  },
);

export const getPendingOrdersOfEMployee = createAsyncThunk(
  "/daily-tasks-log/pending",
  async ({ userID, startDate, endDate }, { rejectWithValue }) => {
    try {
      const res = await api.get(
        `/daily-tasks/get-score/?userID=${userID}&startDate=${startDate}&endDate=${endDate}`,
      );
      return res.data;
    } catch (error) {
      console.error("❌ completeDailyTasks error:", error);

      return rejectWithValue(
        error.response?.data?.message || `Failed to complete daily task`,
      );
    }
  },
);

export const createDelegationTask = createAsyncThunk(
  "/delegation-task/create",
  async ({ description, assignedTo, dueTime }, { rejectWithValue }) => {
    try {
      const res = await api.post("/delegation-tasks/create", {
        description,
        assignedTo,
        dueTime,
      });

      return res.data;
    } catch (error) {
      console.error("create delegation task error", error);
      return rejectWithValue(
        error.response?.data?.message || `Failed to create delegation tasks`,
      );
    }
  },
);

export const getDelegationTasksofEmployee = createAsyncThunk(
  "/get-active-delegation",
  async ({ userID }, { rejectWithValue }) => {
    try {
      const res = await api.get(
        `/delegation-tasks/get-active?userID=${userID}`,
      );
      console.log("response...", res);
      return res.data;
    } catch (error) {
      console.error("create delegation task error", error);
      return rejectWithValue(
        error.response?.data?.message ||
          `Failed to get active delegation tasks`,
      );
    }
  },
);

export const completeDelegationTask = createAsyncThunk(
  "/complete-delegation",
  async ({ taskId }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/delegation-tasks/complete/${taskId}`, {
        taskId,
      });

      return response.data;
    } catch (error) {
      console.error("Failed to complete delegation task:", error);

      return rejectWithValue(
        error.response?.data?.message || "Failed to complete delegation task",
      );
    }
  },
);

export const notCompleteDelegationTask = createAsyncThunk(
  "/not-complete-delegation",
  async ({ taskID, userID, userName }, { rejectWithValue }) => {
    try {
      const response = await api.patch(
        `/delegation-tasks/not-completed?taskID=${taskID}&userID=${userID}&userName=${userName}`,
      );
      return response.data;
    } catch (error) {
      console.error("not complete delegation task error", error);
      return rejectWithValue(
        error.response?.data?.message ||
          `Failed to not complete delegation tasks`,
      );
    }
  },
);

export const getAllEmployeesPerformance = createAsyncThunk(
  "/get-all-performance",
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const res = await api.get(
        `/daily-tasks/all-employee-performance?startDate=${startDate}&endDate=${endDate}`,
      );
      return res.data;
    } catch (error) {
      console.error("not complete delegation task error", error);
      return rejectWithValue(
        error.response?.data?.message ||
          `Failed to not complete delegation tasks`,
      );
    }
  },
);

export const deleteTask = createAsyncThunk(
  "dailyTask/deleteTask",
  async ({ taskId }, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/daily-tasks/delete/${taskId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete task",
      );
    }
  },
);

// =========================================================
// INITIAL STATE
// =========================================================
const initialState = {
  admindailyTasks: [],
  admindelegationTasks: [],
  employeeTasks: [],
  pendingTasks: [],
  weeklySummary: null,
  delegationTasks: [],

  // All employees performance report
  allEmployeesPerformance: [],
  performanceSummary: null,
  performanceLoading: false,
  dailyTasksLoading: false,
  delegationTasksLoading: false,
  loading: false,
  creating: false,
  updating: false,
  error: null,
  success: false,
  message: "",
};

// =========================================================
// SLICE
// =========================================================

const dailyTaskSlice = createSlice({
  name: "dailyTask",
  initialState,

  reducers: {
    clearDailyTaskError: (state) => {
      state.error = null;
    },

    clearDailyTaskSuccess: (state) => {
      state.success = false;
      state.message = "";
    },
  },

  extraReducers: (builder) => {
    // =====================================================
    // FETCH
    // =====================================================

    builder

      .addCase(fetchDailyTasks.pending, (state, action) => {
        const taskType = action.meta.arg?.taskType;

        if (taskType === "daily_task") {
          state.admindailyTasks = true;
        } else if (taskType === "delegation_task") {
          state.delegationTasksLoading = true;
        }

        state.loading = true;
        state.error = null;
      })

      .addCase(fetchDailyTasks.fulfilled, (state, action) => {
        const taskType = action.meta.arg?.taskType;
        const data = action.payload?.data || action.payload || [];

        if (taskType === "daily_task") {
          state.admindailyTasks = data;
          state.dailyTasksLoading = false;
        } else if (taskType === "delegation_task") {
          state.admindelegationTasks = data;
          state.delegationTasksLoading = false;
        }

        state.loading = state.dailyTasksLoading || state.delegationTasksLoading;
      })

      .addCase(fetchDailyTasks.rejected, (state, action) => {
        const taskType = action.meta.arg?.taskType;

        if (taskType === "daily_task") {
          state.dailyTasksLoading = false;
        } else if (taskType === "delegation_task") {
          state.delegationTasksLoading = false;
        }

        state.loading = state.dailyTasksLoading || state.delegationTasksLoading;

        state.error = action.payload;
      });

    // =====================================================
    // CREATE
    // =====================================================

    builder
      .addCase(createDailyTask.pending, (state) => {
        state.creating = true;
        state.error = null;
        state.success = false;
      })

      .addCase(createDailyTask.fulfilled, (state, action) => {
        state.creating = false;
        state.success = true;

        state.message = action.payload?.message || "Task created successfully";

        const newTask = action.payload?.data;

        if (newTask) {
          state.tasks.push(newTask);
        }
      })

      .addCase(createDailyTask.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload;
        state.success = false;
      });

    // =====================================================
    // UPDATE
    // =====================================================

    builder
      .addCase(updateDailyTask.pending, (state) => {
        state.updating = true;
        state.error = null;
        state.success = false;
      })

      .addCase(updateDailyTask.fulfilled, (state, action) => {
        state.updating = false;
        state.success = true;

        state.message = action.payload?.message || "Task updated successfully";

        const updatedTask = action.payload?.data;

        if (updatedTask) {
          const index = state.tasks.findIndex(
            (task) => task.taskId === updatedTask.taskId,
          );

          if (index !== -1) {
            state.tasks[index] = updatedTask;
          }
        }
      })

      .addCase(updateDailyTask.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload;
        state.success = false;
      })
      .addCase(getDailyTaskEmployees.fulfilled, (state, action) => {
        state.employeeTasks = action.payload;
        state.error = null;
        state.loading = false;
      })

      .addCase(getPendingOrdersOfEMployee.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })

      // =========================================================
      // GET PENDING TASKS / WEEKLY SCORE - FULFILLED
      // =========================================================
      .addCase(getPendingOrdersOfEMployee.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.error = null;

        state.message = action.payload?.message || "";

        state.pendingTasks = action.payload?.data?.pendingTasks || [];

        // Agar summary bhi Redux mein rakhna hai
        state.weeklySummary = action.payload?.data?.summary || null;
      })

      // =========================================================
      // GET PENDING TASKS / WEEKLY SCORE - REJECTED
      // =========================================================
      .addCase(getPendingOrdersOfEMployee.rejected, (state, action) => {
        state.loading = false;
        state.success = false;

        state.error = action.payload || "Failed to get pending tasks";

        state.pendingTasks = [];
      })
      .addCase(getDelegationTasksofEmployee.fulfilled, (state, action) => {
        state.delegationTasks = action.payload;
        state.error = null;
        state.loading = false;
      })
      .addCase(completeDelegationTask.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(completeDelegationTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(notCompleteDelegationTask.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(notCompleteDelegationTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // =========================================================
      // ALL EMPLOYEES PERFORMANCE - PENDING
      // =========================================================

      .addCase(getAllEmployeesPerformance.pending, (state) => {
        state.performanceLoading = true;
        state.error = null;
      })

      // =========================================================
      // ALL EMPLOYEES PERFORMANCE - FULFILLED
      // =========================================================

      .addCase(getAllEmployeesPerformance.fulfilled, (state, action) => {
        state.performanceLoading = false;
        state.error = null;

        state.allEmployeesPerformance = action.payload?.data?.employees || [];

        state.performanceSummary = action.payload?.data?.summary || null;

        state.message = action.payload?.message || "";
      })

      // =========================================================
      // ALL EMPLOYEES PERFORMANCE - REJECTED
      // =========================================================

      .addCase(getAllEmployeesPerformance.rejected, (state, action) => {
        state.performanceLoading = false;

        state.error =
          action.payload || "Failed to fetch all employees performance";

        state.allEmployeesPerformance = [];
        state.performanceSummary = null;
      })

      .addCase(deleteTask.fulfilled, (state, action) => {
        const deletedTaskId = action.meta.arg.taskId;

        state.tasks = state.tasks.filter(
          (task) => String(task.id ?? task.taskId) !== String(deletedTaskId),
        );

        state.success = true;
        state.message = action.payload?.message || "Task deleted successfully";
      });
  },
});

export const { clearDailyTaskError, clearDailyTaskSuccess } =
  dailyTaskSlice.actions;

export default dailyTaskSlice.reducer;
