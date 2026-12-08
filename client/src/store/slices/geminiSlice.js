import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const explainWithGemini = createAsyncThunk(
  'gemini/explain',
  async ({ text, type }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/gemini/explain', { text, type });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Gemini AI request failed');
    }
  }
);

export const generateDocsWithGemini = createAsyncThunk(
  'gemini/docs',
  async ({ code, filename }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/gemini/docs', { code, filename });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Gemini docs generation failed');
    }
  }
);

export const generateReadmeWithGemini = createAsyncThunk(
  'gemini/readme',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/gemini/readme', payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Gemini README generation failed');
    }
  }
);

const geminiSlice = createSlice({
  name: 'gemini',
  initialState: {
    result: null,
    mode: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearGeminiResult: (state) => {
      state.result = null;
      state.mode = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const handlePending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const handleFulfilled = (state, action) => {
      state.loading = false;
      state.result = action.payload.result;
      state.mode = action.payload.mode;
    };
    const handleRejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
    };

    builder
      .addCase(explainWithGemini.pending, handlePending)
      .addCase(explainWithGemini.fulfilled, handleFulfilled)
      .addCase(explainWithGemini.rejected, handleRejected)
      .addCase(generateDocsWithGemini.pending, handlePending)
      .addCase(generateDocsWithGemini.fulfilled, handleFulfilled)
      .addCase(generateDocsWithGemini.rejected, handleRejected)
      .addCase(generateReadmeWithGemini.pending, handlePending)
      .addCase(generateReadmeWithGemini.fulfilled, handleFulfilled)
      .addCase(generateReadmeWithGemini.rejected, handleRejected);
  },
});

export const { clearGeminiResult } = geminiSlice.actions;
export default geminiSlice.reducer;
