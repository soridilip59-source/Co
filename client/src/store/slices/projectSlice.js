import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchProjects = createAsyncThunk(
  'projects/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/projects');
      return data.projects;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load projects');
    }
  }
);

export const createProject = createAsyncThunk(
  'projects/create',
  async (projectData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/projects', projectData);
      return data.project;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create project');
    }
  }
);

export const fetchProjectById = createAsyncThunk(
  'projects/fetchOne',
  async (projectId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/projects/${projectId}`);
      return data.project;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load project');
    }
  }
);

export const addProjectMember = createAsyncThunk(
  'projects/addMember',
  async ({ projectId, email }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/projects/${projectId}/members`, { email });
      return data.project;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add member');
    }
  }
);

export const fetchProjectAnalytics = createAsyncThunk(
  'projects/analytics',
  async (projectId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/projects/${projectId}/analytics`);
      return data.analytics;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load analytics');
    }
  }
);

export const toggleProjectShare = createAsyncThunk(
  'projects/toggleShare',
  async (projectId, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/projects/${projectId}/share`);
      return data.project;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update sharing');
    }
  }
);

export const updateProjectReadme = createAsyncThunk(
  'projects/updateReadme',
  async ({ projectId, readme }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/projects/${projectId}/readme`, { readme });
      return data.project;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save README');
    }
  }
);

export const fetchPublicProject = createAsyncThunk(
  'projects/fetchPublic',
  async (shareId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/projects/public/${shareId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Public project not found');
    }
  }
);

const projectSlice = createSlice({
  name: 'projects',
  initialState: {
    list: [],
    current: null,
    analytics: null,
    publicData: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearProjectError: (state) => {
      state.error = null;
    },
    clearCurrentProject: (state) => {
      state.current = null;
      state.analytics = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(createProject.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchProjectById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addProjectMember.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(addProjectMember.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchProjectAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      })
      .addCase(toggleProjectShare.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(toggleProjectShare.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateProjectReadme.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(fetchPublicProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPublicProject.fulfilled, (state, action) => {
        state.loading = false;
        state.publicData = action.payload;
      })
      .addCase(fetchPublicProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProjectError, clearCurrentProject } = projectSlice.actions;
export default projectSlice.reducer;
