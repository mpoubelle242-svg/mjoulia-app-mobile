/**
 * Service API pour les tâches
 * Gère les appels HTTP vers le backend pour les opérations sur les tâches
 */

import apiClient from './apiClient';
import API_CONFIG from '../config/api';

const apiTaskService = {
  /**
   * Récupère toutes les tâches
   * @param {Object} options - Options de filtrage
   * @returns {Promise<Array>} Liste des tâches
   */
  async getAllTasks(options = {}) {
    try {
      const params = {};
      
      if (options.filter === 'active') {
        params.completed = false;
      } else if (options.filter === 'completed') {
        params.completed = true;
      }
      
      if (options.sortBy) {
        params.sortBy = options.sortBy;
      }
      
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.TASKS.BASE, params);
      return response;
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      throw error;
    }
  },

  /**
   * Récupère une tâche par son ID
   * @param {string} id - ID de la tâche
   * @returns {Promise<Object>} Tâche trouvée
   */
  async getTaskById(id) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.TASKS.GET(id));
      return response;
    } catch (error) {
      console.error(`Failed to fetch task ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crée une nouvelle tâche
   * @param {Object} taskData - Données de la tâche
   * @returns {Promise<Object>} Tâche créée
   */
  async createTask(taskData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.TASKS.BASE, taskData);
      return response;
    } catch (error) {
      console.error('Failed to create task:', error);
      throw error;
    }
  },

  /**
   * Met à jour une tâche existante
   * @param {string} id - ID de la tâche
   * @param {Object} updates - Mises à jour à appliquer
   * @returns {Promise<Object>} Tâche mise à jour
   */
  async updateTask(id, updates) {
    try {
      const response = await apiClient.put(API_CONFIG.ENDPOINTS.TASKS.GET(id), updates);
      return response;
    } catch (error) {
      console.error(`Failed to update task ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprime une tâche
   * @param {string} id - ID de la tâche
   * @returns {Promise<Object>} Résultat de la suppression
   */
  async deleteTask(id) {
    try {
      const response = await apiClient.delete(API_CONFIG.ENDPOINTS.TASKS.GET(id));
      return response;
    } catch (error) {
      console.error(`Failed to delete task ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupère les statistiques des tâches
   * @returns {Promise<Object>} Statistiques
   */
  async getTaskStats() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.TASKS.STATS);
      return response;
    } catch (error) {
      console.error('Failed to fetch task stats:', error);
      throw error;
    }
  },
};

export default apiTaskService;