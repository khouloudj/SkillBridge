import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

export const adminRegister = createAsyncThunk("admin/register", async (admin) => {
  try {
    const response = await axios.post("http://localhost:5000/admin/register", admin);
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
});

export const adminLogin = createAsyncThunk("admin/login", async (admin) => {
  try {
    const response = await axios.post("http://localhost:5000/admin/login", admin);
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
});

export const adminCurrent = createAsyncThunk("admin/current", async () => {
  try {
    const response = await axios.get("http://localhost:5000/admin/current", {
      headers: {
        Authorization: localStorage.getItem("token"),
      },
    });
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
});

const initialState = {
  admin: null,
  status: null,
  error: null,
};

export const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    logoutAdmin: (state) => {
      state.admin = null;
      state.status = null;
      localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(adminRegister.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(adminRegister.fulfilled, (state, action) => {
        state.status = "success";
        state.admin = action.payload.data.admin;
        localStorage.setItem("token", action.payload.data.token);
      })
      .addCase(adminRegister.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      // Login
      .addCase(adminLogin.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.status = "success";
        state.admin = action.payload.data.admin;
        localStorage.setItem("token", action.payload.data.token);
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      // Current
      .addCase(adminCurrent.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(adminCurrent.fulfilled, (state, action) => {
        state.status = "success";
        state.admin = action.payload?.data.user;
      })
      .addCase(adminCurrent.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { logoutAdmin } = adminSlice.actions;
export default adminSlice.reducer;