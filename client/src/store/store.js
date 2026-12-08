import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import projectReducer from './slices/projectSlice';
import noteReducer from './slices/noteSlice';
import fileReducer from './slices/fileSlice';
import geminiReducer from './slices/geminiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectReducer,
    notes: noteReducer,
    files: fileReducer,
    gemini: geminiReducer,
  },
});
