import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getProductionByProcess,
  startProductionProcess,
  completeProductionProcess,
  completeQualityWithWastage,
  getAllProduction,
  getAllJobWorkProductionOrders,
  addCommitedDate,
  getAllQualityProduction,
  getAllPackingProduction,
  getCompletedPendingOrders,
  addMachineNumber,
} from "../../services/productionApi";

// fetch production orders by process
export const fetchProductionByProcess = createAsyncThunk(
  "production/fetchProductionByProcess",

  async ({ process, division }, thunkAPI) => {
    try {
      const data = await getProductionByProcess({
        process,

        division,
      });

      return data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

// start production process
export const startProduction = createAsyncThunk(
  "production/startProduction",

  async (payload, thunkAPI) => {
    try {
      console.log("payloaddddddddddddddddddddddddddddd", payload);
      const data = await startProductionProcess(payload);

      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

// get all production orders
export const getAllProductions = createAsyncThunk(
  "/get-all",
  async (division, thunkAPI) => {
    if (!division) {
      throw Error("Division required");
    }
    try {
      console.log("🔥 THUNK DIVISION:", division);
      const data = await getAllProduction(division);
      return data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);
// get all production orders for quality supervisor
export const getAllQualityProductions = createAsyncThunk(
  "/get-all-quality",
  async (division, thunkAPI) => {
    if (!division) {
      throw Error("Division required");
    }
    try {
      const data = await getAllQualityProduction(division);
      return data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);
// get all production orders for packing supervisor
export const getAllPackingProductions = createAsyncThunk(
  "/get-all-packing",
  async (division, thunkAPI) => {
    if (!division) {
      throw Error("Division required");
    }
    try {
      console.log("🔥 THUNK DIVISION:", division);
      const data = await getAllPackingProduction(division);
      return data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);
// get all production jobwork orders
export const getAllJobWorkProductions = createAsyncThunk(
  "/get-alljobwork",
  async (division, thunkAPI) => {
    if (!division) {
      throw Error("Division required");
    }
    try {
      console.log("🔥 THUNK DIVISION:", division);

      const data = await getAllJobWorkProductionOrders(division);
      return data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

// complete production process
export const completeProduction = createAsyncThunk(
  "production/completeProduction",

  async (payload, thunkAPI) => {
    try {
      const data = await completeProductionProcess(payload);

      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

// complete quality plus wastage
export const completeQuality = createAsyncThunk(
  "production/completeQuality",

  async (payload, thunkAPI) => {
    try {
      const data = await completeQualityWithWastage(payload);

      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message,
      );
    }
  },
);

// add commited date to production
export const addCommitedDateToOrder = createAsyncThunk(
  "/production/addcommitment",
  async (
    { committedDate, updatedBy, cycleID, division },
    { rejectWithValue },
  ) => {
    if (!committedDate) {
      throw new Error("Commited date is required");
    }
    console.log("commited date", committedDate);
    try {
      const res = await addCommitedDate({
        committedDate,
        updatedBy,
        cycleID,
        division,
      });
      return res;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

export const getallCycleCompletedPending = createAsyncThunk(
  "/production/completed-pending",
  async ({ division }, { rejectWithValue }) => {
    try {
      if (!division) {
        throw new Error("Division is required");
      }

      const res = await getCompletedPendingOrders({ division });
      return res;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

export const addMachineNo = createAsyncThunk(
  "/production/add-machine-no",
  async ({ machineNo, productionId }, { rejectWithValue }) => {
    try {
      const res = await addMachineNumber({ machineNo, productionId });
      return res;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

// =====================================================
// INITIAL STATE
// =====================================================

const initialState = {
  allProductionOrders: [],
  productionOrders: [],
  jobOrders: [],
  loading: false,
  starting: false,
  completing: false,
  completingQuality: false,
  error: null,
  qualitySuprvsrProduction: [],
  packingSuprvsrProduction: [],
  cycleCompletedPending: [],
  machineUpdating: false,
  machineError: null,
};

// =====================================================
// SLICE
// =====================================================

const productionSlice = createSlice({
  name: "production",

  initialState,

  reducers: {
    clearProductionError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // ==========================================
      // FETCH PRODUCTION
      // ==========================================
      .addCase(fetchProductionByProcess.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(
        fetchProductionByProcess.fulfilled,

        (state, action) => {
          state.loading = false;

          state.productionOrders = action.payload;
        },
      )

      .addCase(
        fetchProductionByProcess.rejected,

        (state, action) => {
          state.loading = false;

          state.error = action.payload;
        },
      )
      // ==========================================
      // START PROCESS
      // ==========================================

      .addCase(startProduction.pending, (state) => {
        state.starting = true;

        state.error = null;
      })

      .addCase(
        startProduction.fulfilled,

        (state) => {
          state.starting = false;
        },
      )

      .addCase(
        startProduction.rejected,

        (state, action) => {
          state.starting = false;

          state.error = action.payload;
        },
      )

      // ==========================================
      // COMPLETE NORMAL PROCESS
      // ==========================================

      .addCase(
        completeProduction.pending,

        (state) => {
          state.completing = true;

          state.error = null;
        },
      )

      .addCase(
        completeProduction.fulfilled,

        (state) => {
          state.completing = false;
        },
      )

      .addCase(
        completeProduction.rejected,

        (state, action) => {
          state.completing = false;

          state.error = action.payload;
        },
      )

      // ==========================================
      // COMPLETE QUALITY + WASTAGE
      // ==========================================

      .addCase(
        completeQuality.pending,

        (state) => {
          state.completingQuality = true;

          state.error = null;
        },
      )

      .addCase(
        completeQuality.fulfilled,

        (state) => {
          state.completingQuality = false;
        },
      )

      .addCase(
        completeQuality.rejected,

        (state, action) => {
          state.completingQuality = false;

          state.error = action.payload;
        },
      )

      .addCase(
        getAllProductions.pending,

        (state) => {
          state.allOrdersLoading = true;

          state.error = null;
        },
      )

      .addCase(
        getAllProductions.fulfilled,

        (state, action) => {
          state.allOrdersLoading = false;

          state.allProductionOrders = action.payload;
        },
      )

      .addCase(
        getAllProductions.rejected,

        (state, action) => {
          state.allOrdersLoading = false;

          state.error = action.payload;
        },
      )
      .addCase(
        getAllJobWorkProductions.pending,

        (state) => {
          state.loading = true;

          state.error = null;
        },
      )

      .addCase(
        getAllJobWorkProductions.fulfilled,

        (state, action) => {
          state.loading = false;

          state.jobOrders = action.payload;
        },
      )

      .addCase(
        getAllJobWorkProductions.rejected,

        (state, action) => {
          state.loading = false;

          state.error = action.payload;
        },
      )
      .addCase(
        addCommitedDateToOrder.fulfilled,

        (state, action) => {
          state.loading = false;
          state.error = null;
        },
      )
      .addCase(
        getAllQualityProductions.fulfilled,

        (state, action) => {
          state.loading = false;

          state.qualitySuprvsrProduction = action.payload;
        },
      )

      .addCase(
        getAllQualityProductions.rejected,

        (state, action) => {
          state.loading = false;

          state.error = action.payload;
        },
      )
      .addCase(
        getallCycleCompletedPending.fulfilled,

        (state, action) => {
          state.loading = false;

          state.cycleCompletedPending = action.payload;
        },
      )

      .addCase(
        getallCycleCompletedPending.rejected,

        (state, action) => {
          state.loading = false;

          state.error = action.payload;
        },
      )

      .addCase(
        getAllPackingProductions.fulfilled,

        (state, action) => {
          state.loading = false;

          state.packingSuprvsrProduction = action.payload;
        },
      )

      .addCase(
        getAllPackingProductions.rejected,

        (state, action) => {
          state.loading = false;

          state.error = action.payload;
        },
      )
      .addCase(addMachineNo.pending, (state) => {
        state.machineUpdating = true;
        state.machineError = null;
      })

      .addCase(addMachineNo.fulfilled, (state, action) => {
        state.machineUpdating = false;

        const updatedProduction = action.payload;

        // Existing production list update
        if (Array.isArray(state.productions)) {
          state.productions = state.productions.map((item) =>
            Number(item.id) === Number(updatedProduction.id)
              ? {
                  ...item,
                  machine_no: updatedProduction.machine_no,
                }
              : item,
          );
        }
      })

      .addCase(addMachineNo.rejected, (state, action) => {
        state.machineUpdating = false;
        state.machineError = action.payload;
      });
  },
});

// =====================================================
// ACTIONS
// =====================================================

export const { clearProductionError } = productionSlice.actions;

// =====================================================
// REDUCER
// =====================================================

export default productionSlice.reducer;
