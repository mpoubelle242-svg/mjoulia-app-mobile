/**
 * Service pour la gestion des tâches avec support hors ligne
 * Utilise la file d'attente hors ligne pour les opérations
 */

import offlineQueueService from './offlineQueueService';
import apiTaskService from './apiTaskService';
import API_CONFIG from '../config/api';

// Stockage local pour les tâches en cache
const LOCAL_TASKS_KEY = 'mjoulia_tasks_cache';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const taskService = {
  /**
   * Récupère toutes les tâches (avec cache local)
   * @param {Object} options - Options de filtrage
   * @returns {Promise<Array>} Liste des tâches
   */
  async getAllTasks(options = {}) {
    try {
      // Essayer d'abord l'API
      if (API_CONFIG.USE_REAL_API) {
        const tasks = await apiTaskService.getAllTasks(options);
        this.cacheTasks(tasks);
        return tasks;
      }
      
      // Sinon utiliser le cache local
      const cachedTasks = await this.getCachedTasks();
      if (cachedTasks && cachedTasks.length > 0) {
        console.log('Using cached tasks');
        return this.filterAndSortTasks(cachedTasks, options);
      }
      
      // Pas de cache, retourner vide
      console.warn('No cached tasks available and real API disabled');
      return [];
      
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      
      // En cas d'erreur, essayer le cache
      const cachedTasks = await this.getCachedTasks();
      if (cachedTasks && cachedTasks.length > 0) {
        console.log('Falling back to cached tasks due to error');
        return this.filterAndSortTasks(cachedTasks, options);
      }
      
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
      if (API_CONFIG.USE_REAL_API) {
        return await apiTaskService.getTaskById(id);
      }
      
      // Chercher dans le cache
      const cachedTasks = await this.getCachedTasks();
      const task = cachedTasks?.find(t => t.id === id);
      if (task) {
        return task;
      }
      
      throw new Error(`Tâche avec ID ${id} non trouvée`);
      
    } catch (error) {
      console.error('Failed to fetch task:', error);
      
      // Chercher dans le cache en fallback
      const cachedTasks = await this.getCachedTasks();
      const task = cachedTasks?.find(t => t.id === id);
      if (task) {
        return task;
      }
      
      throw error;
    }
  },

  /**
   * Crée une nouvelle tâche (avec gestion hors ligne)
   * @param {Object} taskData - Données de la tâche
   * @returns {Promise<Object>} Tâche créée (avec ID temporaire)
   */
  async createTask(taskData) {
    // Générer un ID temporaire pour l'usage local
    const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const taskWithId = {
      ...taskData,
      id: tempId,
      _local: true,
      _pendingSync: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    try {
      // Si l'API réelle est disponible, créer directement
      if (API_CONFIG.USE_REAL_API) {
        const createdTask = await apiTaskService.createTask(taskData);
        
        // Mettre à jour le cache
        const cachedTasks = await this.getCachedTasks();
        const updatedCache = cachedTasks.filter(t => t.id !== tempId);
        updatedCache.push(createdTask);
        await this.cacheTasks(updatedCache);
        
        return createdTask;
      }
      
      // Sinon, ajouter au cache local
      const cachedTasks = await this.getCachedTasks();
      cachedTasks.push(taskWithId);
      await this.cacheTasks(cachedTasks);
      
      // Planifier la synchronisation
      offlineQueueService.createTask(taskWithId);
      
      return taskWithId;
      
    } catch (error) {
      console.error('Failed to create task via API:', error);
      
      // Même en cas d'erreur API, stocker localement
      const cachedTasks = await this.getCachedTasks();
      cachedTasks.push(taskWithId);
      await this.cacheTasks(cachedTasks);
      
      // Planifier la synchronisation pour plus tard
      offlineQueueService.createTask(taskWithId);
      
      return taskWithId;
    }
  },

  /**
   * Met à jour une tâche existante (avec gestion hors ligne)
   * @param {string} id - ID de la tâche
   * @param {Object} updates - Mises à jour à appliquer
   * @returns {Promise<Object>} Tâche mise à jour
   */
  async updateTask(id, updates) {
    const updatedTask = {
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    
    try {
      // Mettre à jour le cache local d'abord
      const cachedTasks = await this.getCachedTasks();
      const taskIndex = cachedTasks.findIndex(t => t.id === id);
      
      if (taskIndex === -1) {
        // Tâche non trouvée localement, peut-être une nouvelle tâche
        cachedTasks.push({
          ...updatedTask,
          _local: true,
          _pendingSync: true,
          createdAt: updatedTask.createdAt || new Date().toISOString(),
        });
      } else {
        // Mettre à jour la tâche existante
        cachedTasks[taskIndex] = {
          ...cachedTasks[taskIndex],
          ...updatedTask,
          _pendingSync: true,
        };
      }
      
      await this.cacheTasks(cachedTasks);
      
      // Si l'API réelle est disponible, synchroniser
      if (API_CONFIG.USE_REAL_API) {
        const result = await apiTaskService.updateTask(id, updates);
        
        // Mettre à jour le cache avec la réponse serveur
        const updatedCache = cachedTasks.map(t => 
          t.id === id ? { ...t, ...result, _pendingSync: false } : t
        );
        await this.cacheTasks(updatedCache);
        
        return result;
      }
      
      // Planifier la synchronisation
      offlineQueueService.updateTask(id, updatedTask);
      
      return cachedTasks.find(t => t.id === id);
      
    } catch (error) {
      console.error('Failed to update task via API:', error);
      
      // Même en cas d'erreur, garder les modifications locales
      offlineQueueService.updateTask(id, updatedTask);
      
      const cachedTasks = await this.getCachedTasks();
      return cachedTasks.find(t => t.id === id) || updatedTask;
    }
  },

  /**
   * Supprime une tâche (avec gestion hors ligne)
   * @param {string} id - ID de la tâche
   * @returns {Promise<boolean>} True si suppression réussie
   */
  async deleteTask(id) {
    try {
      // Supprimer du cache local
      const cachedTasks = await this.getCachedTasks();
      const updatedCache = cachedTasks.filter(t => t.id !== id);
      await this.cacheTasks(updatedCache);
      
      // Marquer comme supprimé localement
      const deletedTask = cachedTasks.find(t => t.id === id);
      if (deletedTask) {
        deletedTask._deleted = true;
        deletedTask._pendingSync = true;
      }
      
      // Si l'API réelle est disponible, supprimer directement
      if (API_CONFIG.USE_REAL_API) {
        await apiTaskService.deleteTask(id);
        return true;
      }
      
      // Planifier la suppression
      offlineQueueService.deleteTask(id);
      
      return true;
      
    } catch (error) {
      console.error('Failed to delete task via API:', error);
      
      // Même en cas d'erreur, supprimer localement
      offlineQueueService.deleteTask(id);
      
      return true;
    }
  },

  /**
   * Bascule l'état de complétion d'une tâche
   * @param {string} id - ID de la tâche
   * @returns {Promise<Object>} Tâche mise à jour
   */
  async toggleTask(id) {
    const cachedTasks = await this.getCachedTasks();
    const task = cachedTasks.find(t => t.id === id);
    
    if (!task) {
      throw new Error(`Tâche avec ID ${id} non trouvée`);
    }
    
    const updates = {
      completed: !task.completed,
      updatedAt: new Date().toISOString(),
    };
    
    return this.updateTask(id, updates);
  },

  /**
   * Récupère les statistiques des tâches
   * @returns {Promise<Object>} Statistiques
   */
  async getTaskStats() {
    try {
      if (API_CONFIG.USE_REAL_API) {
        return await apiTaskService.getTaskStats();
      }
      
      const cachedTasks = await this.getCachedTasks();
      const total = cachedTasks.length;
      const completed = cachedTasks.filter(t => t.completed).length;
      const active = total - completed;
      const highPriority = cachedTasks.filter(t => 
        t.priority === 'high' && !t.completed
      ).length;
      
      return {
        total,
        completed,
        active,
        highPriority,
      };
      
    } catch (error) {
      console.error('Failed to fetch task stats:', error);
      
      // Fallback sur le cache
      const cachedTasks = await this.getCachedTasks();
      const total = cachedTasks.length;
      const completed = cachedTasks.filter(t => t.completed).length;
      const active = total - completed;
      const highPriority = cachedTasks.filter(t => 
        t.priority === 'high' && !t.completed
      ).length;
      
      return {
        total,
        completed,
        active,
        highPriority,
      };
    }
  },

  /**
   * Synchronise les tâches locales avec le serveur
   * @returns {Promise<Object>} Résultat de la synchronisation
   */
  async syncTasks() {
    try {
      const cachedTasks = await this.getCachedTasks();
      const pendingTasks = cachedTasks.filter(t => t._pendingSync);
      
      if (pendingTasks.length === 0) {
        return { synced: 0, message: 'No pending tasks to sync' };
      }
      
      console.log(`Syncing ${pendingTasks.length} tasks...`);
      
      // Pour chaque tâche en attente, essayer de la synchroniser
      let syncedCount = 0;
      let errors = [];
      
      for (const task of pendingTasks) {
        try {
          if (task._deleted) {
            await apiTaskService.deleteTask(task.id);
          } else if (task._local) {
            // Nouvelle tâche
            const result = await apiTaskService.createTask(task);
            // Remplacer l'ID temporaire par l'ID réel
            const updatedCache = cachedTasks.map(t => 
              t.id === task.id ? { ...result, _pendingSync: false } : t
            );
            await this.cacheTasks(updatedCache);
            syncedCount++;
          } else {
            // Mise à jour
            await apiTaskService.updateTask(task.id, task);
            task._pendingSync = false;
            syncedCount++;
          }
        } catch (error) {
          console.error(`Failed to sync task ${task.id}:`, error);
          errors.push({ taskId: task.id, error: error.message });
        }
      }
      
      // Sauvegarder le cache mis à jour
      await this.cacheTasks(cachedTasks);
      
      return {
        synced: syncedCount,
        total: pendingTasks.length,
        errors,
        success: errors.length === 0,
      };
      
    } catch (error) {
      console.error('Failed to sync tasks:', error);
      throw error;
    }
  },

  /**
   * Filtre et trie les tâches selon les options
   */
  filterAndSortTasks(tasks, options) {
    let filtered = [...tasks];
    
    // Filtrage
    if (options.filter === 'active') {
      filtered = filtered.filter(task => !task.completed);
    } else if (options.filter === 'completed') {
      filtered = filtered.filter(task => task.completed);
    }
    
    // Tri
    if (options.sortBy === 'dueDate') {
      filtered.sort((a, b) => new Date(a.dueDate || '9999-12-31') - new Date(b.dueDate || '9999-12-31'));
    } else if (options.sortBy === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      filtered.sort((a, b) => priorityOrder[a.priority || 'low'] - priorityOrder[b.priority || 'low']);
    } else if (options.sortBy === 'createdAt') {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    return filtered;
  },

  /**
   * Récupère les tâches depuis le cache
   */
  async getCachedTasks() {
    try {
      const cache = localStorage.getItem(LOCAL_TASKS_KEY);
      if (!cache) {
        return [];
      }
      
      const { data, timestamp } = JSON.parse(cache);
      
      // Vérifier l'expiration du cache
      if (Date.now() - timestamp > CACHE_TTL) {
        console.log('Task cache expired');
        return [];
      }
      
      return data;
    } catch (error) {
      console.error('Failed to read task cache:', error);
      return [];
    }
  },

  /**
   * Sauvegarde les tâches dans le cache
   */
  async cacheTasks(tasks) {
    try {
      const cache = {
        data: tasks,
        timestamp: Date.now(),
      };
      localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(cache));
    } catch (error) {
      console.error('Failed to cache tasks:', error);
    }
  },

  /**
   * Vide le cache des tâches
   */
  async clearCache() {
    try {
      localStorage.removeItem(LOCAL_TASKS_KEY);
    } catch (error) {
      console.error('Failed to clear task cache:', error);
    }
  },
};

export default taskService;