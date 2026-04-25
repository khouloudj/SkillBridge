import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

export const companyRegister = createAsyncThunk("company/register", async (company) => {
  try {
    const response = await axios.post("http://localhost:5000/company/register", company);
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
});

export const companyLogin = createAsyncThunk("company/login", async (company) => {
  try {
    const response = await axios.post("http://localhost:5000/company/login", company);
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
});

export const companyCurrent = createAsyncThunk("company/current", async () => {
  try {
    const response = await axios.get("http://localhost:5000/company/current", {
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
  company: null,
  status: null,
  error: null,
};

export const companySlice = createSlice({
  name: "company",
  initialState,
  reducers: {
    logoutCompany: (state) => {
      state.company = null;
      state.status = null;
      localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(companyRegister.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(companyRegister.fulfilled, (state, action) => {
        state.status = "success";
        state.company = action.payload.data.company;
        localStorage.setItem("token", action.payload.data.token);
      })
      .addCase(companyRegister.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      // Login
      .addCase(companyLogin.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(companyLogin.fulfilled, (state, action) => {
        state.status = "success";
        state.company = action.payload.data.company;
        localStorage.setItem("token", action.payload.data.token);
      })
      .addCase(companyLogin.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      // Current
      .addCase(companyCurrent.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(companyCurrent.fulfilled, (state, action) => {
        state.status = "success";
        state.company = action.payload?.data.user;
      })
      .addCase(companyCurrent.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { logoutCompany } = companySlice.actions;
export default companySlice.reducer;