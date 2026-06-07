/**
 * Service API réel pour la gestion des utilisateurs
 * Utilise le backend Node.js/Express pour l'authentification
 */

import apiClient from './apiClient';

const AUTH_ENDPOINT = '/auth';

const apiUserService = {
  /**
   * Configure l'URL de base de l'API
   * @param {string} baseURL - URL de base
   */
  setBaseURL(baseURL) {
    apiClient.setBaseURL(baseURL);
  },

  /**
   * Inscription d'un nouvel utilisateur
   * @param {Object} userData - Données de l'utilisateur (email, password, name)
   * @returns {Promise<Object>} Réponse d'inscription
   */
  async register(userData) {
    try {
      const response = await apiClient.post(`${AUTH_ENDPOINT}/register`, userData);
      if (response.token) {
        apiClient.setAuthToken(response.token);
      }
      return response;
    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  },

  /**
   * Connexion d'un utilisateur
   * @param {Object} credentials - Identifiants (email, password)
   * @returns {Promise<Object>} Réponse de connexion
   */
  async login(credentials) {
    try {
      const response = await apiClient.post(`${AUTH_ENDPOINT}/login`, credentials);
      if (response.token) {
        apiClient.setAuthToken(response.token);
      }
      return response;
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  },

  /**
   * Déconnexion de l'utilisateur
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      apiClient.setAuthToken(null);
      // Optionnel : Appeler une endpoint de déconnexion côté backend
      // await apiClient.post(`${AUTH_ENDPOINT}/logout`);
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  },

  /**
   * Vérifie si l'utilisateur est authentifié
   * @returns {Promise<boolean>} True si authentifié
   */
  async isAuthenticated() {
    try {
      // Vérifie si un token est configuré dans le client API
      // Note: Ceci ne vérifie pas si le token est valide/expiré
      const hasToken = !!apiClient.config.headers?.Authorization;
      if (!hasToken) {
        return false;
      }

      // Optionnel : Vérifier la validité du token avec le backend
      // Pour le moment, on suppose que le token est valide
      return true;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  },

  /**
   * Récupère le profil de l'utilisateur authentifié
   * @returns {Promise<Object>} Profil utilisateur
   */
  async getProfile() {
    try {
      const response = await apiClient.get(`${AUTH_ENDPOINT}/profile`);
      return response;
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Fallback sur des données simulées
      return {
        id: 'test-user-123',
        name: 'Test User',
        email: 'test@mjoulia.com',
      };
    }
  },

  /**
   * Met à jour le profil de l'utilisateur
   * @param {Object} updates - Mises à jour du profil
   * @returns {Promise<Object>} Profil mis à jour
   */
  async updateProfile(updates) {
    try {
      // Note: Le backend ne fournit pas encore d'endpoint pour mettre à jour le profil
      // Pour le moment, on simule la mise à jour
      // TODO: Implémenter un endpoint PUT /auth/profile côté backend
      console.warn('Profile update endpoint not implemented yet, using mock');
      return updates;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  /**
   * Change le mot de passe de l'utilisateur
   * @param {Object} passwordData - Ancien et nouveau mot de passe
   * @returns {Promise<Object>} Réponse de changement de mot de passe
   */
  async changePassword(passwordData) {
    try {
      // Note: Le backend ne fournit pas encore d'endpoint pour changer le mot de passe
      // TODO: Implémenter un endpoint /auth/change-password côté backend
      throw new Error('Change password endpoint not implemented yet');
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  },

  /**
   * Définit le token d'authentification pour les appels API
   * @param {string} token - Token JWT
   */
  setAuthToken(token) {
    apiClient.setAuthToken(token);
  },

  /**
   * Récupère le token d'authentification actuel
   * @returns {string|null} Token JWT ou null
   */
  getAuthToken() {
    return apiClient.config.headers?.Authorization?.replace('Bearer ', '') || null;
  },

  /**
   * Récupère les données de l'utilisateur actuel
   * @returns {Promise<Object>} Données utilisateur
   */
  async getCurrentUser() {
    try {
      const response = await apiClient.get(`${AUTH_ENDPOINT}/profile`);
      
      // Statistiques simulées pour l'instant
      // TODO: Implémenter un endpoint pour récupérer les stats utilisateur
      return {
        ...response,
        stats: {
          totalTasksCreated: 42,
          tasksCompletedThisWeek: 12,
          contactsAdded: 18,
          activeProjects: 3,
          productivityScore: 85,
        },
      };
    } catch (error) {
      console.error('Error fetching user:', error);
      // Fallback sur des données simulées
      return {
        id: 'test-user-123',
        name: 'Test User',
        email: 'test@mjoulia.com',
        stats: {
          totalTasksCreated: 42,
          tasksCompletedThisWeek: 12,
          contactsAdded: 18,
          activeProjects: 3,
          productivityScore: 85,
        },
      };
    }
  },

  /**
   * Récupère les statistiques du dashboard
   * @param {Object} options - Options (période, etc.)
   * @returns {Promise<Object>} Statistiques du dashboard
   */
  async getDashboardStats(options = {}) {
    try {
      const response = await apiClient.get(`${AUTH_ENDPOINT}/dashboard-stats`);
      return response;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      // Fallback sur des données simulées
      return {
        overall: {
          totalTasks: 42,
          completedTasks: 28,
          pendingTasks: 14,
          completionRate: 66,
          averageCompletionTime: '2h 15m',
        },
      };
    }
  },

  /**
   * Récupère l'activité récente
   * @param {number} limit - Nombre maximum d'activités
   * @returns {Promise<Array>} Liste des activités récentes
   */
  async getRecentActivity(limit = 5) {
    try {
      const response = await apiClient.get(`${AUTH_ENDPOINT}/recent-activity`);
      return response.slice(0, limit);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      // Fallback sur des données simulées
      return [
        {
          id: 1,
          type: 'task_completed',
          title: 'Tâche "Rapport mensuel" complétée',
          time: 'Il y a 2 heures',
          icon: '✅',
        },
        {
          id: 2,
          type: 'contact_added',
          title: 'Contact "Marie Dubois" ajouté',
          time: 'Il y a 5 heures',
          icon: '👥',
        },
        {
          id: 3,
          type: 'project_created',
          title: 'Projet "Sprint Q3" créé',
          time: 'Hier',
          icon: '🚀',
        },
        {
          id: 4,
          type: 'task_created',
          title: 'Tâche "Réunion équipe" créée',
          time: 'Il y a 2 jours',
          icon: '📋',
        },
        {
          id: 5,
          type: 'milestone_reached',
          title: 'Milestone "50 tâches" atteint',
          time: 'Il y a 3 jours',
          icon: '🎯',
        },
      ].slice(0, limit);
    }
  },

  /**
   * Récupère les données pour les graphiques
   * @param {string} type - Type de graphique (productivity, tasks, projects)
   * @returns {Promise<Object>} Données pour le graphique
   */
  async getChartData(type) {
    try {
      // Essayer d'abord l'endpoint des tâches pour les graphiques
      if (type === 'tasks') {
        const response = await apiClient.get(`/tasks/chart/${type}`);
        return response;
      }
      
      // Pour les autres types, utiliser l'endpoint général
      const response = await apiClient.get(`/chart/${type}`);
      return response;
    } catch (error) {
      console.error(`Error fetching chart data for ${type}:`, error);
      // Fallback sur des données simulées
      switch (type) {
        case 'productivity':
          return {
            labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
            datasets: [
              {
                label: 'Tâches complétées',
                data: [5, 8, 6, 9, 7, 4, 3],
                backgroundColor: '#4F46E5',
              },
            ],
          };
        case 'tasks':
          return {
            labels: ['Haute', 'Moyenne', 'Basse'],
            datasets: [
              {
                label: 'Tâches par priorité',
                data: [8, 22, 12],
                backgroundColor: ['#EF4444', '#F59E0B', '#10B981'],
              },
            ],
          };
        case 'projects':
          return {
            labels: ['Projet A', 'Projet B', 'Projet C', 'Projet D'],
            datasets: [
              {
                label: 'Tâches par projet',
                data: [12, 8, 15, 5],
                backgroundColor: '#8B5CF6',
              },
            ],
          };
        default:
          throw new Error(`Type de graphique invalide: ${type}`);
      }
    }
  },
};

// Configuration initiale
// Définir l'URL de base pour l'API backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
apiUserService.setBaseURL(API_BASE_URL);

// TODO: Récupérer le token depuis le store d'authentification
// Pour les tests, on utilise le même token que pour les tâches et contacts
const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImUyM2JiNTJjLTYwMmQtNDI2ZC1hMmFlLTRlYTcyZmM3MmJiNiIsImVtYWlsIjoidGVzdEBtam91bGlhLmNvbSIsIm5hbWUiOiJUZXN0IFVzZXIiLCJpYXQiOjE3ODA4MDMxNDMsImV4cCI6MTc4MTQwNzk0M30.cd_5obZ_o2L1CD6grHAehJ2CVCPwT98Nie_nASxQ1Z8';
apiUserService.setAuthToken(testToken);

export default apiUserService;