/**
 * Service de synchronisation API
 * Gère la communication avec le backend pour la synchronisation
 */

import apiClient from './apiClient';
import API_CONFIG from '../config/api';

const apiSyncService = {
  /**
   * Vérifie la connectivité réseau
   * @returns {Promise<boolean>} True si connecté
   */
  async checkConnectivity() {
    try {
      await apiClient.get(API_CONFIG.ENDPOINTS.HEALTH, {}, { timeout: 5000 });
      return true;
    } catch (error) {
      console.warn('Connectivity check failed:', error.message);
      return false;
    }
  },

  /**
   * Synchronise les données locales avec le serveur
   * @param {Object} data - Données à synchroniser
   * @param {string} authToken - Token d'authentification
   * @returns {Promise<Object>} Résultat de la synchronisation
   */
  async sync(data, authToken) {
    try {
      const response = await apiClient.post(
        API_CONFIG.ENDPOINTS.SYNC.BASE,
        data,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );
      return response;
    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    }
  },

  /**
   * Récupère les opérations en attente depuis le serveur
   * @param {string} authToken - Token d'authentification
   * @returns {Promise<Array>} Liste des opérations en attente
   */
  async getPendingOperations(authToken) {
    try {
      const response = await apiClient.get(
        API_CONFIG.ENDPOINTS.SYNC.PENDING,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );
      return response;
    } catch (error) {
      console.error('Failed to fetch pending operations:', error);
      throw error;
    }
  },

  /**
   * Résout un conflit de synchronisation
   * @param {string} conflictId - ID du conflit
   * @param {Object} resolution - Résolution choisie
   * @param {string} authToken - Token d'authentification
   * @returns {Promise<Object>} Résultat de la résolution
   */
  async resolveConflict(conflictId, resolution, authToken) {
    try {
      const response = await apiClient.post(
        `${API_CONFIG.ENDPOINTS.SYNC.CONFLICT}/${conflictId}`,
        resolution,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );
      return response;
    } catch (error) {
      console.error('Conflict resolution failed:', error);
      throw error;
    }
  },

  /**
   * Récupère l'état de synchronisation du serveur
   * @param {string} authToken - Token d'authentification
   * @returns {Promise<Object>} État de synchronisation
   */
  async getSyncStatus(authToken) {
    try {
      const response = await apiClient.get(
        API_CONFIG.ENDPOINTS.SYNC.BASE,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
          },
        }
      );
      return response;
    } catch (error) {
      console.error('Failed to fetch sync status:', error);
      throw error;
    }
  },
};

export default apiSyncService;