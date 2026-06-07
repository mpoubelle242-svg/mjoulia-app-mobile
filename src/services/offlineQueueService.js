/**
 * Service de file d'attente hors ligne robuste
 * Gère les opérations en attente avec stockage persistant et retry intelligent
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from './apiClient';
import API_CONFIG from '../config/api';

const QUEUE_STORAGE_KEY = 'mjoulia_offline_queue';
const MAX_QUEUE_SIZE = 100;
const MAX_RETRIES = API_CONFIG.SYNC_CONFIG.MAX_RETRIES;
const RETRY_INTERVAL = API_CONFIG.SYNC_CONFIG.RETRY_INTERVAL;

class OfflineQueueService {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
    this.lastSyncAttempt = null;
    this.nextRetryDelay = RETRY_INTERVAL;
    this.subscribers = new Set();
    
    // Initialiser la file depuis le stockage
    this.initialize();
  }

  /**
   * Initialise la file d'attente depuis le stockage local
   */
  async initialize() {
    try {
      const storedQueue = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      if (storedQueue) {
        this.queue = JSON.parse(storedQueue);
        console.log(`Offline queue initialized with ${this.queue.length} pending operations`);
      }
    } catch (error) {
      console.error('Failed to initialize offline queue:', error);
      this.queue = [];
    }
  }

  /**
   * Sauvegarde la file d'attente dans le stockage local
   */
  async persistQueue() {
    try {
      await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to persist offline queue:', error);
    }
  }

  /**
   * Ajoute une opération à la file d'attente
   * @param {Object} operation - Opération à ajouter
   */
  async enqueue(operation) {
    const queueItem = {
      id: this.generateId(),
      type: operation.type,
      data: operation.data,
      entityId: operation.entityId,
      timestamp: Date.now(),
      retries: 0,
      status: 'pending',
      lastError: null,
      metadata: operation.metadata || {},
    };

    // Vérifier la taille maximale
    if (this.queue.length >= MAX_QUEUE_SIZE) {
      console.warn('Offline queue is full, removing oldest pending operation');
      const oldestPending = this.queue.find(item => item.status === 'pending');
      if (oldestPending) {
        this.queue = this.queue.filter(item => item.id !== oldestPending.id);
      }
    }

    this.queue.push(queueItem);
    await this.persistQueue();
    
    console.log(`Operation enqueued: ${queueItem.type} (ID: ${queueItem.id})`);
    this.notifySubscribers();

    // Démarrer le traitement si on est en ligne
    this.processQueueIfOnline();

    return queueItem.id;
  }

  /**
   * Génère un ID unique pour une opération
   */
  generateId() {
    return `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Traite la file d'attente si le réseau est disponible
   */
  async processQueueIfOnline() {
    // Vérifier si on est déjà en train de traiter
    if (this.isProcessing) {
      return;
    }

    // Vérifier la connectivité
    try {
      const isOnline = await this.checkConnectivity();
      if (!isOnline) {
        console.log('Network offline, queue processing postponed');
        return;
      }
    } catch (error) {
      console.error('Failed to check connectivity:', error);
      return;
    }

    // Démarrer le traitement
    this.processQueue();
  }

  /**
   * Traite toutes les opérations en attente
   */
  async processQueue() {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;
    console.log(`Processing offline queue with ${this.queue.length} operations`);

    try {
      const pendingOperations = this.queue.filter(item => item.status === 'pending');
      
      for (const operation of pendingOperations) {
        try {
          await this.executeOperation(operation);
          operation.status = 'completed';
          operation.completedAt = Date.now();
          console.log(`Operation completed: ${operation.type} (ID: ${operation.id})`);
        } catch (error) {
          console.error(`Operation failed: ${operation.type} (ID: ${operation.id})`, error);
          
          operation.retries++;
          operation.lastError = error.message;
          operation.lastAttempt = Date.now();

          if (operation.retries >= MAX_RETRIES) {
            operation.status = 'failed';
            console.error(`Operation failed after ${MAX_RETRIES} retries: ${operation.type}`);
          } else {
            // Calcule le délai de retry avec backoff exponentiel
            const delay = RETRY_INTERVAL * Math.pow(2, operation.retries - 1);
            operation.nextRetry = Date.now() + delay;
            console.log(`Scheduling retry ${operation.retries} in ${delay}ms`);
          }
        }

        // Sauvegarder après chaque opération
        await this.persistQueue();
        this.notifySubscribers();
      }
    } catch (error) {
      console.error('Error processing offline queue:', error);
    } finally {
      this.isProcessing = false;
      this.lastSyncAttempt = Date.now();
      
      // Nettoyer les opérations terminées après un délai
      setTimeout(() => this.cleanupCompletedOperations(), 5000);
    }
  }

  /**
   * Exécute une opération spécifique
   */
  async executeOperation(operation) {
    switch (operation.type) {
      case 'CREATE_TASK':
        await apiClient.post(API_CONFIG.ENDPOINTS.TASKS.BASE, operation.data);
        break;
      case 'UPDATE_TASK':
        await apiClient.put(`${API_CONFIG.ENDPOINTS.TASKS.BASE}/${operation.entityId}`, operation.data);
        break;
      case 'DELETE_TASK':
        await apiClient.delete(`${API_CONFIG.ENDPOINTS.TASKS.BASE}/${operation.entityId}`);
        break;
      case 'CREATE_CONTACT':
        await apiClient.post(API_CONFIG.ENDPOINTS.CONTACTS.BASE, operation.data);
        break;
      case 'UPDATE_CONTACT':
        await apiClient.put(`${API_CONFIG.ENDPOINTS.CONTACTS.BASE}/${operation.entityId}`, operation.data);
        break;
      case 'DELETE_CONTACT':
        await apiClient.delete(`${API_CONFIG.ENDPOINTS.CONTACTS.BASE}/${operation.entityId}`);
        break;
      case 'SYNC_ALL':
        // Synchronisation complète
        await apiClient.post(API_CONFIG.ENDPOINTS.SYNC.BASE, operation.data);
        break;
      default:
        throw new Error(`Unknown operation type: ${operation.type}`);
    }
  }

  /**
   * Vérifie la connectivité réseau
   */
  async checkConnectivity() {
    try {
      // Tentative de requête HEAD vers l'endpoint health
      await apiClient.get(API_CONFIG.ENDPOINTS.HEALTH, {}, { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Nettoie les opérations terminées (complétées ou échouées après max retries)
   */
  async cleanupCompletedOperations() {
    const cutoffTime = Date.now() - (24 * 60 * 60 * 1000); // 24 heures
    
    this.queue = this.queue.filter(item => {
      if (item.status === 'completed' && item.completedAt < cutoffTime) {
        console.log(`Cleaning up completed operation: ${item.type} (ID: ${item.id})`);
        return false;
      }
      if (item.status === 'failed' && item.lastAttempt < cutoffTime) {
        console.log(`Cleaning up failed operation: ${item.type} (ID: ${item.id})`);
        return false;
      }
      return true;
    });

    await this.persistQueue();
    this.notifySubscribers();
  }

  /**
   * Force la synchronisation immédiate
   */
  async forceSync() {
    console.log('Forcing offline queue sync');
    await this.processQueue();
  }

  /**
   * Récupère l'état de la file d'attente
   */
  getQueueStatus() {
    const pending = this.queue.filter(item => item.status === 'pending');
    const completed = this.queue.filter(item => item.status === 'completed');
    const failed = this.queue.filter(item => item.status === 'failed');

    return {
      total: this.queue.length,
      pending: pending.length,
      completed: completed.length,
      failed: failed.length,
      isProcessing: this.isProcessing,
      lastSyncAttempt: this.lastSyncAttempt,
      pendingOperations: pending.map(op => ({
        id: op.id,
        type: op.type,
        entityId: op.entityId,
        timestamp: op.timestamp,
        retries: op.retries,
        lastError: op.lastError,
      })),
    };
  }

  /**
   Vide la file d'attente
   */
  async clearQueue() {
    this.queue = [];
    await this.persistQueue();
    this.notifySubscribers();
    console.log('Offline queue cleared');
  }

  /**
   * S'abonne aux mises à jour de la file d'attente
   */
  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Notifie tous les abonnés
   */
  notifySubscribers() {
    const status = this.getQueueStatus();
    this.subscribers.forEach(callback => {
      try {
        callback(status);
      } catch (error) {
        console.error('Error in queue subscription callback:', error);
      }
    });
  }

  /**
   * Crée une opération de création de tâche
   */
  createTask(taskData) {
    return this.enqueue({
      type: 'CREATE_TASK',
      data: taskData,
      entityId: taskData.id,
      metadata: { action: 'create_task' },
    });
  }

  /**
   * Crée une opération de mise à jour de tâche
   */
  updateTask(taskId, taskData) {
    return this.enqueue({
      type: 'UPDATE_TASK',
      data: taskData,
      entityId: taskId,
      metadata: { action: 'update_task', taskId },
    });
  }

  /**
   * Crée une opération de suppression de tâche
   */
  deleteTask(taskId) {
    return this.enqueue({
      type: 'DELETE_TASK',
      data: null,
      entityId: taskId,
      metadata: { action: 'delete_task', taskId },
    });
  }

  /**
   * Crée une opération de création de contact
   */
  createContact(contactData) {
    return this.enqueue({
      type: 'CREATE_CONTACT',
      data: contactData,
      entityId: contactData.id,
      metadata: { action: 'create_contact' },
    });
  }

  /**
   * Crée une opération de mise à jour de contact
   */
  updateContact(contactId, contactData) {
    return this.enqueue({
      type: 'UPDATE_CONTACT',
      data: contactData,
      entityId: contactId,
      metadata: { action: 'update_contact', contactId },
    });
  }

  /**
   * Crée une opération de suppression de contact
   */
  deleteContact(contactId) {
    return this.enqueue({
      type: 'DELETE_CONTACT',
      data: null,
      entityId: contactId,
      metadata: { action: 'delete_contact', contactId },
    });
  }

  /**
   * Crée une opération de synchronisation complète
   */
  syncAll(data) {
    return this.enqueue({
      type: 'SYNC_ALL',
      data,
      entityId: null,
      metadata: { action: 'full_sync' },
    });
  }
}

// Instance singleton
const offlineQueueService = new OfflineQueueService();
export default offlineQueueService;