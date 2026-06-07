import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiUserService from '../services/apiUserService';

const initialState = {
  id: null,
  name: '',
  email: '',
  avatar: '',
  role: '',
  company: '',
  preferences: {
    defaultProject: 'Mjoulia',
    defaultView: 'dashboard',
    timezone: 'Europe/Paris',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  },
  stats: {
    totalTasks: 0,
    completedTasks: 0,
    activeContacts: 0,
    productivityScore: 0,
  },
  subscription: {
    plan: 'free',
    status: 'inactive',
    expiresAt: null,
  },
  loading: false,
  error: null,
};

export const fetchUserProfile = createAsyncThunk('user/fetchProfile', async () => {
  // Appel API réel
  const profile = await apiUserService.getProfile();
  const dashboardStats = await apiUserService.getDashboardStats();
  
  // Mapper les données de l'API vers notre structure
  return {
    id: profile.id || 'user_123',
    name: profile.name || 'Utilisateur',
    email: profile.email || 'user@example.com',
    avatar: '👨‍💼',
    role: 'CEO',
    company: 'Mjoulia',
    preferences: {
      defaultProject: 'Mjoulia',
      defaultView: 'dashboard',
      timezone: 'Europe/Paris',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
    },
    stats: {
      totalTasks: dashboardStats?.overall?.totalTasks || 0,
      completedTasks: dashboardStats?.overall?.completedTasks || 0,
      activeContacts: dashboardStats?.user?.contactsAdded || 0,
      productivityScore: dashboardStats?.user?.productivityScore || 0,
    },
    subscription: {
      plan: 'pro',
      status: 'active',
      expiresAt: '2026-12-31',
    },
  };
});

export const updateUserProfile = createAsyncThunk('user/updateProfile', async (updates) => {
  // Appel API réel
  const updatedProfile = await apiUserService.updateProfile(updates);
  return updatedProfile;
});

export const updateUserPreferences = createAsyncThunk('user/updatePreferences', async (preferences) => {
  // Pour l'instant, on simule car l'API ne gère pas encore les préférences
  await new Promise((resolve) => setTimeout(resolve, 200));
  return preferences;
});

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    updateStats: (state, action) => {
      state.stats = { ...state.stats, ...action.payload };
    },
    clearUser: (state) => {
      return { ...initialState };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        Object.assign(state, action.payload);
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Update profile
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        Object.assign(state, action.payload);
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Update preferences
      .addCase(updateUserPreferences.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserPreferences.fulfilled, (state, action) => {
        state.loading = false;
        state.preferences = { ...state.preferences, ...action.payload };
      })
      .addCase(updateUserPreferences.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { updateStats, clearUser } = userSlice.actions;

// Selectors
export const selectUser = (state) => state.user;
export const selectUserId = (state) => state.user.id;
export const selectUserName = (state) => state.user.name;
export const selectUserEmail = (state) => state.user.email;
export const selectUserAvatar = (state) => state.user.avatar;
export const selectUserRole = (state) => state.user.role;
export const selectUserCompany = (state) => state.user.company;
export const selectUserPreferences = (state) => state.user.preferences;
export const selectUserStats = (state) => state.user.stats;
export const selectUserSubscription = (state) => state.user.subscription;
export const selectUserLoading = (state) => state.user.loading;
export const selectUserError = (state) => state.user.error;

export default userSlice.reducer;