import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import tasksReducer from './tasksSlice';
import contactsReducer from './contactsSlice';
import settingsReducer from './settingsSlice';
import userReducer from './userSlice';
import dashboardReducer from './dashboardSlice';
import authReducer from './authSlice';
import offlineReducer from './offlineSlice';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['tasks', 'contacts', 'settings', 'user', 'auth', 'offline'], // persist all slices
};

const rootReducer = {
  tasks: tasksReducer,
  contacts: contactsReducer,
  settings: settingsReducer,
  user: userReducer,
  dashboard: dashboardReducer,
  auth: authReducer,
  offline: offlineReducer,
};

const persistedReducer = persistReducer(persistConfig, (state, action) => {
  // Handle reset action
  if (action.type === 'RESET_STORE') {
    state = undefined;
  }
  return rootReducer(state, action);
});

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);