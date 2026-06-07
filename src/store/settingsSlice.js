import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  theme: 'light', // 'light' or 'dark'
  language: 'fr', // 'fr' or 'en'
  notifications: {
    email: true,
    push: true,
    sound: true,
    vibration: false,
  },
  privacy: {
    analytics: true,
    crashReports: false,
    dataSharing: false,
  },
  appearance: {
    fontSize: 'medium', // 'small', 'medium', 'large'
    reduceMotion: false,
    highContrast: false,
  },
  data: {
    syncFrequency: 'hourly', // 'hourly', 'daily', 'weekly', 'manual'
    autoBackup: true,
    backupFrequency: 'weekly',
  },
  loading: false,
  error: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    updateNotificationSettings: (state, action) => {
      state.notifications = { ...state.notifications, ...action.payload };
    },
    updatePrivacySettings: (state, action) => {
      state.privacy = { ...state.privacy, ...action.payload };
    },
    updateAppearanceSettings: (state, action) => {
      state.appearance = { ...state.appearance, ...action.payload };
    },
    updateDataSettings: (state, action) => {
      state.data = { ...state.data, ...action.payload };
    },
    resetSettings: (state) => {
      return { ...initialState };
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setTheme,
  toggleTheme,
  setLanguage,
  updateNotificationSettings,
  updatePrivacySettings,
  updateAppearanceSettings,
  updateDataSettings,
  resetSettings,
  setLoading,
  setError,
} = settingsSlice.actions;

// Selectors
export const selectTheme = (state) => state.settings.theme;
export const selectLanguage = (state) => state.settings.language;
export const selectNotifications = (state) => state.settings.notifications;
export const selectPrivacy = (state) => state.settings.privacy;
export const selectAppearance = (state) => state.settings.appearance;
export const selectData = (state) => state.settings.data;
export const selectSettingsLoading = (state) => state.settings.loading;
export const selectSettingsError = (state) => state.settings.error;
export const selectIsDarkMode = (state) => state.settings.theme === 'dark';

export default settingsSlice.reducer;