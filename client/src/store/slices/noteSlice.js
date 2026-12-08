import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNotes = createAsyncThunk(
  'notes/fetchByProject',
  async (projectId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/notes/project/${projectId}`);
      return data.notes;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load notes');
    }
  }
);

export const createNote = createAsyncThunk(
  'notes/create',
  async ({ projectId, title, content }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/notes/project/${projectId}`, { title, content });
      return data.note;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create note');
    }
  }
);

export const updateNote = createAsyncThunk(
  'notes/update',
  async ({ noteId, title, content }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/notes/${noteId}`, { title, content });
      return data.note;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update note');
    }
  }
);

export const deleteNote = createAsyncThunk(
  'notes/delete',
  async (noteId, { rejectWithValue }) => {
    try {
      await api.delete(`/notes/${noteId}`);
      return noteId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete note');
    }
  }
);

const noteSlice = createSlice({
  name: 'notes',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearNotes: (state) => {
      state.list = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotes.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchNotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createNote.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(updateNote.fulfilled, (state, action) => {
        const idx = state.list.findIndex((n) => n._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteNote.fulfilled, (state, action) => {
        state.list = state.list.filter((n) => n._id !== action.payload);
      });
  },
});

export const { clearNotes } = noteSlice.actions;
export default noteSlice.reducer;
