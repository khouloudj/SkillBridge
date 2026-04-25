import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = "http://localhost:5000/qcm";
const getToken = () => ({ Authorization: localStorage.getItem("token") });

// Créer un QCM
export const createQcm = createAsyncThunk("qcm/create", async ({ offer, questions }) => {
  try {
    const response = await axios.post(`${BASE_URL}/add`, { offer, questions }, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Tous les QCMs
export const getAllQcms = createAsyncThunk("qcm/getAll", async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Un QCM par ID
export const getQcmById = createAsyncThunk("qcm/getById", async (id) => {
  try {
    const response = await axios.get(`${BASE_URL}/${id}`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// QCM par offre (pour step1)
export const getQcmByOffer = createAsyncThunk("qcm/getByOffer", async (offerId) => {
  try {
    const response = await axios.get(`${BASE_URL}/offer/${offerId}`, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Mettre à jour un QCM
export const updateQcm = createAsyncThunk("qcm/update", async ({ id, qcmData }) => {
  try {
    const response = await axios.put(`${BASE_URL}/${id}`, qcmData, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Ajouter une question à un QCM
export const addQuestion = createAsyncThunk("qcm/addQuestion", async ({ id, question }) => {
  try {
    const response = await axios.put(`${BASE_URL}/question/add/${id}`, question, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Supprimer une question d'un QCM
export const deleteQuestion = createAsyncThunk("qcm/deleteQuestion", async ({ id, questionIndex }) => {
  try {
    const response = await axios.put(`${BASE_URL}/question/delete/${id}`, { questionIndex }, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Supprimer un QCM
export const deleteQcm = createAsyncThunk("qcm/delete", async (id) => {
  try {
    await axios.delete(`${BASE_URL}/${id}`, { headers: getToken() });
    return id;
  } catch (error) { console.error(error); throw error; }
});

const initialState = {
  qcms: [],
  selectedQcm: null,   // QCM affiché en détail
  offerQcm: null,      // QCM lié à une offre (pour step1)
  status: null,
  error: null,
};

export const qcmSlice = createSlice({
  name: "qcm",
  initialState,
  reducers: {
    clearSelectedQcm: (state) => { state.selectedQcm = null; },
    clearOfferQcm: (state) => { state.offerQcm = null; },
  },
  extraReducers: (builder) => {
    builder
      // Create
      .addCase(createQcm.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(createQcm.fulfilled, (state, action) => {
        state.status = "success";
        state.qcms.push(action.payload.data.qcm);
      })
      .addCase(createQcm.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get All
      .addCase(getAllQcms.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getAllQcms.fulfilled, (state, action) => {
        state.status = "success";
        state.qcms = action.payload.data.qcms;
      })
      .addCase(getAllQcms.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get By Id
      .addCase(getQcmById.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getQcmById.fulfilled, (state, action) => {
        state.status = "success";
        state.selectedQcm = action.payload.data.qcm;
      })
      .addCase(getQcmById.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Get By Offer
      .addCase(getQcmByOffer.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getQcmByOffer.fulfilled, (state, action) => {
        state.status = "success";
        state.offerQcm = action.payload.data.qcm;
      })
      .addCase(getQcmByOffer.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Update
      .addCase(updateQcm.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(updateQcm.fulfilled, (state, action) => {
        state.status = "success";
        const updated = action.payload.data.qcm;
        const index = state.qcms.findIndex((q) => q._id === updated._id);
        if (index !== -1) state.qcms[index] = updated;
        if (state.selectedQcm?._id === updated._id) state.selectedQcm = updated;
      })
      .addCase(updateQcm.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      // Add Question
      .addCase(addQuestion.fulfilled, (state, action) => {
        state.status = "success";
        const updated = action.payload.data.qcm;
        const index = state.qcms.findIndex((q) => q._id === updated._id);
        if (index !== -1) state.qcms[index] = updated;
        if (state.selectedQcm?._id === updated._id) state.selectedQcm = updated;
      })

      // Delete Question
      .addCase(deleteQuestion.fulfilled, (state, action) => {
        state.status = "success";
        const updated = action.payload.data.qcm;
        const index = state.qcms.findIndex((q) => q._id === updated._id);
        if (index !== -1) state.qcms[index] = updated;
        if (state.selectedQcm?._id === updated._id) state.selectedQcm = updated;
      })

      // Delete
      .addCase(deleteQcm.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(deleteQcm.fulfilled, (state, action) => {
        state.status = "success";
        state.qcms = state.qcms.filter((q) => q._id !== action.payload);
      })
      .addCase(deleteQcm.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; });
  },
});

export const { clearSelectedQcm, clearOfferQcm } = qcmSlice.actions;
export default qcmSlice.reducer;