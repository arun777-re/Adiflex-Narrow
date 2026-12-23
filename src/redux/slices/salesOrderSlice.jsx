import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getSalesOrders,
  createSalesOrder,
  updateSalesOrder,
  cancelSalesOrderApi,
 
} from "../../services/salesApi";

//  get all sales orders from google sheets 

export const fetchSalesOrders = createAsyncThunk(
  "salesOrders/fetchAll",
  async (filters={}, { rejectWithValue }) => {
    try {
      const res = await getSalesOrders(filters);
      console.log("responsesesesesesesesesese",res)
      return res;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// create sales order in google sheets

export const addSalesOrder = createAsyncThunk(
  "salesOrders/create",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await createSalesOrder(payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// ================= UPDATE =================

export const editSalesOrder = createAsyncThunk(
  "salesOrders/update",
  async ({ soNo, payload }, { rejectWithValue }) => {
    if(!soNo){
      throw new Error("Sales Order No is required");
    }
    try {
console.log("SoNo..................",soNo)
      const data = await updateSalesOrder({soNO:soNo, payload:payload});
      return data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);


export const cancelSalesOrder = createAsyncThunk(
  "sales-orders/cancel",
  async (payload, { rejectWithValue }) => {
    console.log("payload.....",payload)
    try {
      const res = await cancelSalesOrderApi(payload);
      return res;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Sales Order cancellation failed"
      );
    }
  }
);




const initialState = {
  salesOrders: [],
  loading: false,
  error: null,
  addSalesOrderSuccess:{},
  cancellationError:null,
  cancellationSuccess:null
};

const salesOrderSlice = createSlice({
  name: "salesOrders",

  initialState,

reducers: {
  clearSalesError(state) {
    state.error = null;
  },

  clearCancellationState(state) {
    state.cancellationError = null;
    state.cancellationSuccess = null;
    state.loading = false;
  },
},

  extraReducers: (builder) => {
    builder

      // ================= FETCH =================

      .addCase(fetchSalesOrders.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchSalesOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.salesOrders = action.payload;
      })

      .addCase(fetchSalesOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ================= CREATE =================

      .addCase(addSalesOrder.pending, (state) => {
        state.loading = true;
      })

      .addCase(addSalesOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.addSalesOrderSuccess = action.payload;
      })

      .addCase(addSalesOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ================= UPDATE =================

      .addCase(editSalesOrder.pending, (state) => {
        state.loading = true;
      })

     .addCase(editSalesOrder.fulfilled, (state, action) => {
  state.loading = false;

  const updatedOrder = action.payload;

  if (!Array.isArray(state.salesOrders)) {
    console.error(
      "salesOrders is not an array:",
      state.salesOrders
    );
    return;
  }

  const index = state.salesOrders.findIndex(
    (item) => item.so_no === updatedOrder.so_no
  );

  if (index !== -1) {
    state.salesOrders[index] = {
      ...state.salesOrders[index],
      ...updatedOrder,
    };
  }
})

      .addCase(editSalesOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(cancelSalesOrder.pending, (state, action) => {
        state.loading = true;
        state.cancellationError = null;
        state.cancellationSuccess = null;
      })
      .addCase(cancelSalesOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.cancellationSuccess = action.payload;
      })
      .addCase(cancelSalesOrder.rejected, (state, action) => {
        state.loading = false;
        state.cancellationError = action.payload;
      })
  },
});


export const { clearSalesError,clearCancellationState } = salesOrderSlice.actions;

export default salesOrderSlice.reducer;