/**
 * Slice Redux pour la gestion de l'état hors ligne
 * Centralise l'état de la connectivité et de la file d'attente
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import offlineQueueService from '../services/offlineQueueService';
import apiSyncService from '../services/apiSyncService';

// Thunk pour vérifier la connectivité
export const checkConnectivity = createAsyncThunk(
  'offline/checkConnectivity',
  async () => {
    const isConnected = await apiSyncService.checkConnectivity();
    return { isConnected };
  }
);

// Thunk pour forcer la synchronisation
export const forceSync = createAsyncThunk(
  'offline/forceSync',
  async (_, { rejectWithValue }) => {
    try {
      const result = await offlineQueueService.forceSync();
      return { success: true, result };
    } catch (error) {
      return rejectWithValue({ error: error.message });
    }
  }
);

// Thunk pour récupérer l'état de la file d'attente
export const fetchQueueStatus = createAsyncThunk(
  'offline/fetchQueueStatus',
  async () => {
    const status = offlineQueueService.getQueueStatus();
    return status;
  }
);

const initialState = {
  // État de connectivité
  isConnected: true,
  isInternetReachable: true,
  connectionType: 'unknown',
  lastConnectivityCheck: null,
  
  // État de la file d'attente
  queueStatus: {
    total: 0,
    pending: 0,
    completed: 0,
    failed: 0,
    isProcessing: false,
    lastSyncAttempt: null,
  },
  
  // État de synchronisation
  syncStatus: 'idle', // 'idle', 'syncing', 'success', 'error'
  lastSuccessfulSync: null,
  syncError: null,
  
  // Configuration
  autoSyncEnabled: true,
  syncInterval: 5 * 60 * 1000, // 5 minutes en millisecondes
  retryCount: 0,
  
  // Chargement et erreurs
  loading: false,
  error: null,
};

const offlineSlice = createSlice({
  name: 'offline',
  initialState,
  reducers: {
    // Mettre à jour l'état de connectivité
    updateConnectivity: (state, action) => {
      const { isConnected, isInternetReachable, connectionType } = action.payload;
      state.isConnected = isConnected;
      state.isInternetReachable = isInternetReachable;
      state.connectionType = connectionType;
      state.lastConnectivityCheck = Date.now();
      
      // Si on revient en ligne, déclencher la synchronisation si nécessaire
      if (isConnected && isInternetReachable && state.queueStatus.pending > 0) {
        state.syncStatus = 'syncing';
      }
    },
    
    // Mettre à jour l'état de la file d'attente
    updateQueueStatus: (state, action) => {
      state.queueStatus = { ...state.queueStatus, ...action.payload };
    },
    
    // Mettre à jour l'état de synchronisation
    updateSyncStatus: (state, action) => {
      state.syncStatus = action.payload.status;
      if (action.payload.error) {
        state.syncError = action.payload.error;
        state.retryCount += 1;
      } else {
        state.syncError = null;
        state.retryCount = 0;
      }
      
      if (action.payload.status === 'success') {
        state.lastSuccessfulSync = Date.now();
      }
    },
    
    // Activer/désactiver la synchronisation automatique
    toggleAutoSync: (state) => {
      state.autoSyncEnabled = !state.autoSyncEnabled;
    },
    
    // Configurer l'intervalle de synchronisation
    setSyncInterval: (state, action) => {
      state.syncInterval = action.payload;
    },
    
    // Réinitialiser l'état des erreurs
    clearErrors: (state) => {
      state.error = null;
      state.syncError = null;
      state.retryCount = 0;
    },
    
    // Réinitialiser l'état complet
    resetOfflineState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // checkConnectivity
      .addCase(checkConnectivity.pending, (state) => {
        state.loading = true;
      })
      .addCase(checkConnectivity.fulfilled, (state, action) => {
        state.loading = false;
        state.isConnected = action.payload.isConnected;
        state.lastConnectivityCheck = Date.now();
      })
      .addCase(checkConnectivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.isConnected = false;
      })
      
      // forceSync
      .addCase(forceSync.pending, (state) => {
        state.loading = true;
        state.syncStatus = 'syncing';
        state.queueStatus.isProcessing = true;
      })
      .addCase(forceSync.fulfilled, (state, action) => {
        state.loading = false;
        state.syncStatus = 'success';
        state.queueStatus.isProcessing = false;
        state.lastSuccessfulSync = Date.now();
        state.retryCount = 0;
      })
      .addCase(forceSync.rejected, (state, action) => {
        state.loading = false;
        state.syncStatus = 'error';
        state.queueStatus.isProcessing = false;
        state.syncError = action.payload?.error || action.error.message;
        state.retryCount += 1;
      })
      
      // fetchQueueStatus
      .addCase(fetchQueueStatus.fulfilled, (state, action) => {
        state.queueStatus = action.payload;
      });
  },
});

// Export des actions
export const {
  updateConnectivity,
  updateQueueStatus,
  updateSyncStatus,
  toggleAutoSync,
  setSyncInterval,
  clearErrors,
  resetOfflineState,
} = offlineSlice.actions;

// Export des sélecteurs
export const selectIsConnected = (state) => state.offline.isConnected;
export const selectIsInternetReachable = (state) => state.offline.isInternetReachable;
export const selectConnectionType = (state) => state.offline.connectionType;
export const selectQueueStatus = (state) => state.offline.queueStatus;
export const selectSyncStatus = (state) => state.offline.syncStatus;
export const selectLastSuccessfulSync = (state) => state.offline.lastSuccessfulSync;
export const selectAutoSyncEnabled = (state) => state.offline.autoSyncEnabled;
export const selectSyncError = (state) => state.offline.syncError;
export const selectOfflineLoading = (state) => state.offline.loading;
export const selectOfflineError = (state) => state.offline.error;
export const selectRetryCount = (state) => state.offline.retryCount;

// Sélecteur dérivé : est-on hors ligne ?
export const selectIsOffline = (state) => 
  !state.offline.isConnected || !state.offline.isInternetReachable;

// Sélecteur dérivé : y a-t-il des opérations en attente ?
export const selectHasPendingOperations = (state) => 
  state.offline.queueStatus.pending > 0;

// Sélecteur dérivé : la synchronisation est-elle en cours ?
export const selectIsSyncing = (state) => 
  state.offline.syncStatus === 'syncing' || state.offline.queueStatus.isProcessing;

export default offlineSlice.reducer;