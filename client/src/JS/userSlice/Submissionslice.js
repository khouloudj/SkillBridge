import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = "http://localhost:5000/submission";
const getToken = () => ({ Authorization: localStorage.getItem("token") });

// Soumettre les réponses d'un QCM (score calculé automatiquement côté backend)
export const submitQcm = createAsyncThunk("submission/submit", async ({ user, qcm, answers }) => {
  try {
    const response = await axios.post(`${BASE_URL}/submit`, { user, qcm, answers }, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Toutes les soumissions (admin)
export const getAllSubmissions = createAsyncThunk("submission/getAll", async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Une soumission par ID
export const getSubmissionById = createAsyncThunk("submission/getById", async (id) => {
  try {
    const response = await axios.get(`${BASE_URL}/${id}`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Historique des soumissions d'un user
export const getSubmissionsByUser = createAsyncThunk("submission/getByUser", async (userId) => {
  try {
    const response = await axios.get(`${BASE_URL}/user/${userId}`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Mettre à jour une soumission
export const updateSubmission = createAsyncThunk("submission/update", async ({ id, data }) => {
  try {
    const response = await axios.put(`${BASE_URL}/${id}`, data, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Supprimer une soumission
export const deleteSubmission = createAsyncThunk("submission/delete", async (id) => {
  try {
    await axios.delete(`${BASE_URL}/${id}`, { headers: getToken() });
    return id;
  } catch (error) { console.error(error); throw error; }
});

const initialState = {
  submissions: [],
  selectedSubmission: null,
  lastScore: null,  // score du dernier QCM soumis (% calculé par le backend)
  status: null,
  error: null,
};

export const submissionSlice = createSlice({
  name: "submission",
  initialState,
  reducers: {
    clearLastScore: (state) => { state.lastScore = null; },
    clearSelectedSubmission: (state) => { state.selectedSubmission = null; },
  },
  extraReducers: (builder) => {
    builder
      // Submit
      .addCase(submitQcm.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(submitQcm.fulfilled, (state, action) => {
        state.status = "success";
        const sub = action.payload.data.submission;
        state.submissions.push(sub);
        state.lastScore = sub.score; // % calculé automatiquement par le backend
      })
      .addCase(submitQcm.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get All
      .addCase(getAllSubmissions.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getAllSubmissions.fulfilled, (state, action) => {
        state.status = "success";
        state.submissions = action.payload.data.submissions;
      })
      .addCase(getAllSubmissions.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get By Id
      .addCase(getSubmissionById.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getSubmissionById.fulfilled, (state, action) => {
        state.status = "success";
        state.selectedSubmission = action.payload.data.submission;
      })
      .addCase(getSubmissionById.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get By User
      .addCase(getSubmissionsByUser.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getSubmissionsByUser.fulfilled, (state, action) => {
        state.status = "success";
        state.submissions = action.payload.data.submissions;
      })
      .addCase(getSubmissionsByUser.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Update
      .addCase(updateSubmission.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(updateSubmission.fulfilled, (state, action) => {
        state.status = "success";
        const updated = action.payload.data.submission;
        const index = state.submissions.findIndex((s) => s._id === updated._id);
        if (index !== -1) state.submissions[index] = updated;
      })
      .addCase(updateSubmission.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Delete
      .addCase(deleteSubmission.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(deleteSubmission.fulfilled, (state, action) => {
        state.status = "success";
        state.submissions = state.submissions.filter((s) => s._id !== action.payload);
      })
      .addCase(deleteSubmission.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; });
  },
});

export const { clearLastScore, clearSelectedSubmission } = submissionSlice.actions;
export default submissionSlice.reducer;