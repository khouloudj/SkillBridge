import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = "http://localhost:5000/offer";
const getToken = () => ({ Authorization: localStorage.getItem("token") });

// Créer une offre
export const createOffer = createAsyncThunk("offer/create", async (offerData) => {
  try {
    const response = await axios.post(`${BASE_URL}/add`, offerData, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Toutes les offres
export const getAllOffers = createAsyncThunk("offer/getAll", async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Filtrer (domain, type, location)
export const filterOffers = createAsyncThunk("offer/filter", async ({ domain, type, location } = {}) => {
  try {
    const response = await axios.get(`${BASE_URL}/search/filter`, {
      params: { domain, type, location },
    });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Une offre par ID
export const getOfferById = createAsyncThunk("offer/getById", async (id) => {
  try {
    const response = await axios.get(`${BASE_URL}/${id}`);
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Offres d'une company
export const getOffersByCompany = createAsyncThunk("offer/getByCompany", async (companyId) => {
  try {
    const response = await axios.get(`${BASE_URL}/company/${companyId}`);
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Mettre à jour
export const updateOffer = createAsyncThunk("offer/update", async ({ id, offerData }) => {
  try {
    const response = await axios.put(`${BASE_URL}/${id}`, offerData, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Fermer une offre
export const closeOffer = createAsyncThunk("offer/close", async (id) => {
  try {
    const response = await axios.put(`${BASE_URL}/close/${id}`, {}, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Ouvrir une offre
export const openOffer = createAsyncThunk("offer/open", async (id) => {
  try {
    const response = await axios.put(`${BASE_URL}/open/${id}`, {}, { headers: getToken() });
    return response;
  } catch (error) { console.error(error); throw error; }
});

// Supprimer
export const deleteOffer = createAsyncThunk("offer/delete", async (id) => {
  try {
    await axios.delete(`${BASE_URL}/${id}`, { headers: getToken() });
    return id;
  } catch (error) { console.error(error); throw error; }
});

const initialState = {
  offers: [],
  selectedOffer: null,
  status: null,
  error: null,
};

export const offerSlice = createSlice({
  name: "offer",
  initialState,
  reducers: {
    clearSelectedOffer: (state) => { state.selectedOffer = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOffer.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(createOffer.fulfilled, (state, action) => {
        state.status = "success";
        state.offers.push(action.payload.data.offer);
      })
      .addCase(createOffer.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      .addCase(getAllOffers.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getAllOffers.fulfilled, (state, action) => {
        state.status = "success";
        state.offers = action.payload.data.offers;
      })
      .addCase(getAllOffers.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      .addCase(filterOffers.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(filterOffers.fulfilled, (state, action) => {
        state.status = "success";
        state.offers = action.payload.data.offers;
      })
      .addCase(filterOffers.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      .addCase(getOfferById.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getOfferById.fulfilled, (state, action) => {
        state.status = "success";
        state.selectedOffer = action.payload.data.offer;
      })
      .addCase(getOfferById.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      .addCase(getOffersByCompany.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(getOffersByCompany.fulfilled, (state, action) => {
        state.status = "success";
        state.offers = action.payload.data.offers;
      })
      .addCase(getOffersByCompany.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      .addCase(updateOffer.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(updateOffer.fulfilled, (state, action) => {
        state.status = "success";
        const updated = action.payload.data.offer;
        const index = state.offers.findIndex((o) => o._id === updated._id);
        if (index !== -1) state.offers[index] = updated;
        if (state.selectedOffer?._id === updated._id) state.selectedOffer = updated;
      })
      .addCase(updateOffer.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })

      .addCase(closeOffer.fulfilled, (state, action) => {
        const updated = action.payload.data.offer;
        const index = state.offers.findIndex((o) => o._id === updated._id);
        if (index !== -1) state.offers[index] = updated;
      })

      .addCase(openOffer.fulfilled, (state, action) => {
        const updated = action.payload.data.offer;
        const index = state.offers.findIndex((o) => o._id === updated._id);
        if (index !== -1) state.offers[index] = updated;
      })

      .addCase(deleteOffer.pending, (state) => { state.status = "pending"; state.error = null; })
      .addCase(deleteOffer.fulfilled, (state, action) => {
        state.status = "success";
        state.offers = state.offers.filter((o) => o._id !== action.payload);
      })
      .addCase(deleteOffer.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; });
  },
});

export const { clearSelectedOffer } = offerSlice.actions;
export default offerSlice.reducer;