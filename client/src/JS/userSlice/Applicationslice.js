import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = "http://localhost:5000/application";
const getToken = () => ({ Authorization: localStorage.getItem("token") });

// Postuler à une offre
export const applyToOffer = createAsyncThunk("application/apply", async ({ user, offer }) => {
  try {
    const response = await axios.post(`${BASE_URL}/apply`, { user, offer }, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Toutes les candidatures
export const getAllApplications = createAsyncThunk("application/getAll", async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Une candidature par ID
export const getApplicationById = createAsyncThunk("application/getById", async (id) => {
  try {
    const response = await axios.get(`${BASE_URL}/${id}`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Candidatures d'un user
export const getApplicationsByUser = createAsyncThunk("application/getByUser", async (userId) => {
  try {
    const response = await axios.get(`${BASE_URL}/user/${userId}`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Candidatures d'une offre
export const getApplicationsByOffer = createAsyncThunk("application/getByOffer", async (offerId) => {
  try {
    const response = await axios.get(`${BASE_URL}/offer/${offerId}`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Step 1 — soumettre score QCM
export const updateQcmScore = createAsyncThunk("application/qcm", async ({ id, score }) => {
  try {
    const response = await axios.put(`${BASE_URL}/qcm/${id}`, { score }, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Step 2 — soumettre projet + github
export const updateProjectScore = createAsyncThunk("application/project", async ({ id, score, githubLink }) => {
  try {
    const response = await axios.put(`${BASE_URL}/project/${id}`, { score, githubLink }, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Step 3 — entretien + score final calculé
export const updateInterviewScore = createAsyncThunk("application/interview", async ({ id, score, meetLink }) => {
  try {
    const response = await axios.put(`${BASE_URL}/interview/${id}`, { score, meetLink }, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Accepter une candidature
export const acceptApplication = createAsyncThunk("application/accept", async (id) => {
  try {
    const response = await axios.put(`${BASE_URL}/accept/${id}`, {}, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Rejeter une candidature
export const rejectApplication = createAsyncThunk("application/reject", async (id) => {
  try {
    const response = await axios.put(`${BASE_URL}/reject/${id}`, {}, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

const initialState = {
  applications: [],
  selectedApplication: null,
  status: null,
  error: null,
};

// Helper pour mettre à jour une application dans la liste
const updateInList = (state, updated) => {
  const index = state.applications.findIndex((a) => a._id === updated._id);
  if (index !== -1) state.applications[index] = updated;
  if (state.selectedApplication?._id === updated._id) state.selectedApplication = updated;
};

export const applicationSlice = createSlice({
  name: "application",
  initialState,
  reducers: {
    clearSelectedApplication: (state) => { state.selectedApplication = null; },
  },
  extraReducers: (builder) => {
    builder
      // Apply
      .addCase(applyToOffer.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(applyToOffer.fulfilled, (state, action) => {
        state.status = "success";
        state.applications.push(action.payload.data.application);
      })
      .addCase(applyToOffer.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get All
      .addCase(getAllApplications.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getAllApplications.fulfilled, (state, action) => {
        state.status = "success";
        state.applications = action.payload.data.applications;
      })
      .addCase(getAllApplications.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get By Id
      .addCase(getApplicationById.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getApplicationById.fulfilled, (state, action) => {
        state.status = "success";
        state.selectedApplication = action.payload.data.application;
      })
      .addCase(getApplicationById.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get By User
      .addCase(getApplicationsByUser.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getApplicationsByUser.fulfilled, (state, action) => {
        state.status = "success";
        state.applications = action.payload.data.applications;
      })
      .addCase(getApplicationsByUser.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get By Offer
      .addCase(getApplicationsByOffer.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getApplicationsByOffer.fulfilled, (state, action) => {
        state.status = "success";
        state.applications = action.payload.data.applications;
      })
      .addCase(getApplicationsByOffer.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // QCM Score (step1)
      .addCase(updateQcmScore.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(updateQcmScore.fulfilled, (state, action) => {
        state.status = "success";
        updateInList(state, action.payload.data.application);
      })
      .addCase(updateQcmScore.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Project Score (step2)
      .addCase(updateProjectScore.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(updateProjectScore.fulfilled, (state, action) => {
        state.status = "success";
        updateInList(state, action.payload.data.application);
      })
      .addCase(updateProjectScore.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Interview Score (step3)
      .addCase(updateInterviewScore.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(updateInterviewScore.fulfilled, (state, action) => {
        state.status = "success";
        updateInList(state, action.payload.data.application);
      })
      .addCase(updateInterviewScore.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Accept
      .addCase(acceptApplication.fulfilled, (state, action) => {
        state.status = "success";
        updateInList(state, action.payload.data.application);
      })

      // Reject
      .addCase(rejectApplication.fulfilled, (state, action) => {
        state.status = "success";
        updateInList(state, action.payload.data.application);
      });
  },
});

export const { clearSelectedApplication } = applicationSlice.actions;
export default applicationSlice.reducer;