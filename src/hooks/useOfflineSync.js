/**
 * Hook complet pour la synchronisation hors ligne
 * Combine la détection réseau, la file d'attente et la synchronisation automatique
 */

import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import useNetwork from './useNetwork';
import offlineQueueService from '../services/offlineQueueService';
import {
  updateConnectivity,
  updateQueueStatus,
  updateSyncStatus,
  selectIsConnected,
  selectQueueStatus,
  selectSyncStatus,
  selectAutoSyncEnabled,
  selectIsOffline,
  selectHasPendingOperations,
  selectIsSyncing,
  forceSync,
  fetchQueueStatus,
} from '../store/offlineSlice';

const useOfflineSync = () => {
  const dispatch = useDispatch();
  
  // État du réseau via notre hook personnalisé
  const {
    isConnected,
    isInternetReachable,
    connectionType,
    isOffline: networkIsOffline,
    manualCheck: manualNetworkCheck,
  } = useNetwork();
  
  // État Redux
  const reduxIsConnected = useSelector(selectIsConnected);
  const queueStatus = useSelector(selectQueueStatus);
  const syncStatus = useSelector(selectSyncStatus);
  const autoSyncEnabled = useSelector(selectAutoSyncEnabled);
  const reduxIsOffline = useSelector(selectIsOffline);
  const hasPendingOperations = useSelector(selectHasPendingOperations);
  const isSyncing = useSelector(selectIsSyncing);
  
  // Mettre à jour l'état Redux quand le réseau change
  useEffect(() => {
    dispatch(updateConnectivity({
      isConnected,
      isInternetReachable,
      connectionType,
    }));
  }, [dispatch, isConnected, isInternetReachable, connectionType]);
  
  // S'abonner aux mises à jour de la file d'attente
  useEffect(() => {
    const unsubscribe = offlineQueueService.subscribe(status => {
      dispatch(updateQueueStatus(status));
    });
    
    // Récupérer l'état initial
    dispatch(fetchQueueStatus());
    
    return unsubscribe;
  }, [dispatch]);
  
  // Synchronisation automatique quand on revient en ligne
  useEffect(() => {
    const wasOffline = reduxIsOffline;
    const isNowOnline = !networkIsOffline;
    
    if (wasOffline && isNowOnline && autoSyncEnabled && hasPendingOperations) {
      console.log('Network restored, triggering auto-sync');
      dispatch(updateSyncStatus({ status: 'syncing' }));
      
      // Délai court pour laisser le réseau se stabiliser
      setTimeout(() => {
        handleForceSync();
      }, 2000);
    }
  }, [networkIsOffline, reduxIsOffline, autoSyncEnabled, hasPendingOperations, dispatch]);
  
  // Synchronisation périodique si en ligne
  useEffect(() => {
    if (!autoSyncEnabled || networkIsOffline || isSyncing) {
      return;
    }
    
    const interval = setInterval(() => {
      if (hasPendingOperations) {
        console.log('Periodic sync triggered');
        handleForceSync();
      }
    }, 5 * 60 * 1000); // Toutes les 5 minutes
    
    return () => clearInterval(interval);
  }, [autoSyncEnabled, networkIsOffline, hasPendingOperations, isSyncing]);
  
  // Forcer la synchronisation
  const handleForceSync = useCallback(async () => {
    try {
      dispatch(updateSyncStatus({ status: 'syncing' }));
      await offlineQueueService.forceSync();
      dispatch(updateSyncStatus({ status: 'success' }));
    } catch (error) {
      console.error('Sync failed:', error);
      dispatch(updateSyncStatus({ 
        status: 'error', 
        error: error.message 
      }));
    }
  }, [dispatch]);
  
  // Planifier une opération
  const scheduleOperation = useCallback((type, data, entityId = null, metadata = {}) => {
    return offlineQueueService.enqueue({
      type,
      data,
      entityId,
      metadata,
    });
  }, []);
  
  // Vérifier manuellement la connectivité
  const checkConnectivity = useCallback(async () => {
    const networkState = await manualNetworkCheck();
    dispatch(updateConnectivity({
      isConnected: networkState.isConnected,
      isInternetReachable: networkState.isInternetReachable,
      connectionType: networkState.type,
    }));
    return networkState;
  }, [dispatch, manualNetworkCheck]);
  
  // Nettoyer la file d'attente
  const clearQueue = useCallback(async () => {
    await offlineQueueService.clearQueue();
    dispatch(fetchQueueStatus());
  }, [dispatch]);
  
  // Créer une tâche avec gestion hors ligne
  const createTask = useCallback((taskData) => {
    return scheduleOperation('CREATE_TASK', taskData, taskData.id, {
      action: 'create_task',
      title: taskData.title,
    });
  }, [scheduleOperation]);
  
  // Mettre à jour une tâche avec gestion hors ligne
  const updateTask = useCallback((taskId, taskData) => {
    return scheduleOperation('UPDATE_TASK', taskData, taskId, {
      action: 'update_task',
      taskId,
      title: taskData.title,
    });
  }, [scheduleOperation]);
  
  // Supprimer une tâche avec gestion hors ligne
  const deleteTask = useCallback((taskId) => {
    return scheduleOperation('DELETE_TASK', null, taskId, {
      action: 'delete_task',
      taskId,
    });
  }, [scheduleOperation]);
  
  // Créer un contact avec gestion hors ligne
  const createContact = useCallback((contactData) => {
    return scheduleOperation('CREATE_CONTACT', contactData, contactData.id, {
      action: 'create_contact',
      name: contactData.name,
    });
  }, [scheduleOperation]);
  
  // Mettre à jour un contact avec gestion hors ligne
  const updateContact = useCallback((contactId, contactData) => {
    return scheduleOperation('UPDATE_CONTACT', contactData, contactId, {
      action: 'update_contact',
      contactId,
      name: contactData.name,
    });
  }, [scheduleOperation]);
  
  // Supprimer un contact avec gestion hors ligne
  const deleteContact = useCallback((contactId) => {
    return scheduleOperation('DELETE_CONTACT', null, contactId, {
      action: 'delete_contact',
      contactId,
    });
  }, [scheduleOperation]);
  
  // Obtenir des statistiques de synchronisation
  const getSyncStats = useCallback(() => {
    const now = Date.now();
    const lastSync = queueStatus.lastSyncAttempt;
    const timeSinceLastSync = lastSync ? now - lastSync : null;
    
    return {
      pendingCount: queueStatus.pending,
      completedCount: queueStatus.completed,
      failedCount: queueStatus.failed,
      isProcessing: queueStatus.isProcessing,
      lastSyncAttempt: lastSync,
      timeSinceLastSync,
      syncStatus,
      connectionType,
      isOnline: !networkIsOffline,
    };
  }, [queueStatus, syncStatus, connectionType, networkIsOffline]);
  
  return {
    // États
    isConnected: reduxIsConnected,
    isInternetReachable,
    connectionType,
    isOffline: reduxIsOffline,
    queueStatus,
    syncStatus,
    autoSyncEnabled,
    hasPendingOperations,
    isSyncing,
    
    // Actions
    forceSync: handleForceSync,
    checkConnectivity,
    clearQueue,
    scheduleOperation,
    
    // Opérations spécifiques
    createTask,
    updateTask,
    deleteTask,
    createContact,
    updateContact,
    deleteContact,
    
    // Utilitaires
    getSyncStats,
    
    // Propriétés dérivées
    canSync: !networkIsOffline && hasPendingOperations && !isSyncing,
    shouldShowSyncIndicator: hasPendingOperations || isSyncing,
    syncProgress: queueStatus.total > 0 
      ? (queueStatus.completed / queueStatus.total) * 100 
      : 100,
  };
};

export default useOfflineSync;