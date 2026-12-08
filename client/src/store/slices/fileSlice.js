import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchFiles = createAsyncThunk(
  'files/fetchByProject',
  async (projectId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/files/project/${projectId}`);
      return data.files;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load files');
    }
  }
);

export const uploadFile = createAsyncThunk(
  'files/upload',
  async ({ projectId, file }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post(`/files/project/${projectId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.file;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload file');
    }
  }
);

export const previewFile = createAsyncThunk(
  'files/preview',
  async (fileDoc, { rejectWithValue }) => {
    try {
      if (fileDoc.mimetype.startsWith('image/')) {
        const res = await api.get(`/files/${fileDoc._id}/preview`, { responseType: 'blob' });
        const url = URL.createObjectURL(res.data);
        return {
          type: 'image',
          originalName: fileDoc.originalName,
          url,
        };
      }
      const { data } = await api.get(`/files/${fileDoc._id}/preview`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to preview file');
    }
  }
);

export const deleteFile = createAsyncThunk(
  'files/delete',
  async (fileId, { rejectWithValue }) => {
    try {
      await api.delete(`/files/${fileId}`);
      return fileId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete file');
    }
  }
);

const fileSlice = createSlice({
  name: 'files',
  initialState: {
    list: [],
    preview: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearFiles: (state) => {
      state.list = [];
      state.preview = null;
      state.error = null;
    },
    clearPreview: (state) => {
      state.preview = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFiles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFiles.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchFiles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(previewFile.fulfilled, (state, action) => {
        state.preview = action.payload;
      })
      .addCase(previewFile.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.list = state.list.filter((f) => f._id !== action.payload);
      });
  },
});

export const { clearFiles, clearPreview } = fileSlice.actions;
export default fileSlice.reducer;
