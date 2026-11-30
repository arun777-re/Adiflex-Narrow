
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";



export const getAnalyticsSummary = createAsyncThunk(
  "analytics/overview",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/analytics/overview`,
        { params }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Analytics Overview Error:",
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch analytics summary"
      );
    }
  }
);

// =========================================================
// GET CUSTOMER PERFORMANCE
// =========================================================

export const getCustomerPerformance = createAsyncThunk(
  "analytics/customer-performance",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/analytics/customer-performance`,
        { params }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Customer Performance Error:",
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch customer performance"
      );
    }
  }
);

export const getSalesTrends = createAsyncThunk(
  "analytics/sales-trends",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/analytics/sales-trends`,
        { params }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Customer Performance Error:",
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch customer performance"
      );
    }
  }
);

// =========================================================
// INITIAL STATE
// =========================================================

const initialState = {
  summary: {
    ordersReceived: 0,
    ordersCompleted: 0,
    pendingOrders: 0,
    sales: 0,
    previousOrdersReceived: 0,
    previousOrdersCompleted: 0,
    previousPendingOrders: 0,
    previousSales: 0,
  },

  customerPerformance: [],
 sales_trends:[],
  orders: {
    weekly: [],
    division: [],
  },

  sales: {
    weekly: [],
    division: [],
  },

  loading: {
    summary: false,
    customerPerformance: false,
  },

  error: {
    summary: null,
    customerPerformance: null,
  },
};

// =========================================================
// REPAIR INVALID ANALYTICS STATE
// =========================================================

const repairAnalyticsState = (state) => {
  if (!state.loading || typeof state.loading !== "object") {
    state.loading = {
      summary: false,
      customerPerformance: false,
    };
  }

  if (!state.error || typeof state.error !== "object") {
    state.error = {
      summary: null,
      customerPerformance: null,
    };
  }

  if (!Array.isArray(state.customerPerformance)) {
    state.customerPerformance = [];
  }
}; 
// =========================================================
// ANALYTICS SLICE
// =========================================================

const analyticsSlice = createSlice({
  name: "analytics",

  initialState,

  reducers: {
    clearAnalyticsErrors: (state) => {
      state.error.summary = null;
      state.error.customerPerformance = null;
    },

    resetAnalytics: () => initialState,
  },

 
extraReducers: (builder) => {

  // =====================================================
  // ANALYTICS OVERVIEW
  // =====================================================

  builder
    .addCase(getAnalyticsSummary.pending, (state) => {
      repairAnalyticsState(state);

      state.loading.summary = true;
      state.error.summary = null;
    })

    .addCase(getAnalyticsSummary.fulfilled, (state, action) => {
      repairAnalyticsState(state);

      state.loading.summary = false;

      const response = action.payload;

      const row = Array.isArray(response?.data)
        ? response.data[0] || {}
        : response?.data || response || {};

      state.summary = row;
    })

    .addCase(getAnalyticsSummary.rejected, (state, action) => {
      repairAnalyticsState(state);

      state.loading.summary = false;
      state.error.summary =
        action.payload || action.error.message;
    });

  // =====================================================
  // CUSTOMER PERFORMANCE
  // =====================================================

  builder
    .addCase(getCustomerPerformance.pending, (state) => {
      repairAnalyticsState(state);

      state.loading.customerPerformance = true;
      state.error.customerPerformance = null;
    })

    .addCase(getCustomerPerformance.fulfilled, (state, action) => {
      repairAnalyticsState(state);

      state.loading.customerPerformance = false;

      const response = action.payload;

      state.customerPerformance = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];
    })

    .addCase(getCustomerPerformance.rejected, (state, action) => {
      repairAnalyticsState(state);

      state.loading.customerPerformance = false;
      state.error.customerPerformance =
        action.payload || action.error.message;
    })

    .addCase(getSalesTrends.fulfilled,(state,action)=>{
      state.sales_trends = action.payload;
    })
},

});

// =========================================================
// ACTIONS
// =========================================================

export const {
  clearAnalyticsErrors,
  resetAnalytics,
} = analyticsSlice.actions;

// =========================================================
// REDUCER
// =========================================================

export default analyticsSlice.reducer;
