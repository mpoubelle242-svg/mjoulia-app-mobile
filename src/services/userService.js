/**
 * Service mock pour la gestion des utilisateurs et statistiques
 * Simule une API backend avec délais réalistes
 */

const MOCK_USER = {
  id: 'user-123',
  firstName: 'Yoann',
  lastName: 'CEO',
  email: 'yoann@mjoulia.com',
  avatarUrl: null,
  role: 'admin',
  preferences: {
    theme: 'light',
    notifications: {
      email: true,
      push: true,
      taskReminders: true,
    },
    language: 'fr',
    timezone: 'Europe/Paris',
  },
  stats: {
    totalTasksCreated: 42,
    tasksCompletedThisWeek: 12,
    contactsAdded: 23,
    activeProjects: 3,
    productivityScore: 85,
  },
  createdAt: '2026-06-01T08:00:00Z',
  lastLogin: '2026-06-07T00:30:00Z',
};

const MOCK_DASHBOARD_STATS = {
  overall: {
    totalTasks: 45,
    completedTasks: 12,
    pendingTasks: 33,
    completionRate: 27,
    averageCompletionTime: '2.5 jours',
  },
  weekly: {
    tasksCompleted: [5, 8, 3, 12, 9, 6, 4],
    productivityScore: [65, 72, 68, 85, 78, 82, 75],
    activeHours: [6, 7, 5, 8, 6, 7, 5],
  },
  projects: [
    { name: 'Mjoulia', tasks: 18, completed: 6, color: '#4F46E5' },
    { name: 'Projet Alpha', tasks: 12, completed: 3, color: '#10B981' },
    { name: 'Projet Beta', tasks: 8, completed: 2, color: '#F59E0B' },
    { name: 'Infrastructure', tasks: 7, completed: 1, color: '#EF4444' },
  ],
  recentActivity: [
    {
      id: 'act-1',
      type: 'task_completed',
      title: 'Tâche "Réviser wireframes" terminée',
      timestamp: '2026-06-07T00:15:00Z',
      icon: '✅',
    },
    {
      id: 'act-2',
      type: 'contact_added',
      title: 'Nouveau contact "David Robert" ajouté',
      timestamp: '2026-06-06T23:45:00Z',
      icon: '👥',
    },
    {
      id: 'act-3',
      type: 'task_created',
      title: 'Tâche "Écrire documentation" créée',
      timestamp: '2026-06-06T22:30:00Z',
      icon: '📝',
    },
    {
      id: 'act-4',
      type: 'project_updated',
      title: 'Projet "Mjoulia" mis à jour',
      timestamp: '2026-06-06T21:15:00Z',
      icon: '🚀',
    },
    {
      id: 'act-5',
      type: 'settings_changed',
      title: 'Thème changé en mode clair',
      timestamp: '2026-06-06T20:00:00Z',
      icon: '⚙️',
    },
  ],
};

const simulateDelay = (min = 200, max = 800) => {
  return new Promise(resolve => {
    setTimeout(resolve, Math.random() * (max - min) + min);
  });
};

const userService = {
  /**
   * Récupère les informations de l'utilisateur courant
   * @returns {Promise<Object>} Informations utilisateur
   */
  async getCurrentUser() {
    await simulateDelay();
    return { ...MOCK_USER };
  },

  /**
   * Met à jour les informations de l'utilisateur
   * @param {Object} updates - Mises à jour à appliquer
   * @returns {Promise<Object>} Utilisateur mis à jour
   */
  async updateUser(updates) {
    await simulateDelay();
    // Fusion profonde pour les préférences
    if (updates.preferences) {
      MOCK_USER.preferences = {
        ...MOCK_USER.preferences,
        ...updates.preferences,
        notifications: {
          ...MOCK_USER.preferences.notifications,
          ...(updates.preferences.notifications || {}),
        },
      };
      delete updates.preferences;
    }
    
    Object.assign(MOCK_USER, updates);
    MOCK_USER.lastLogin = new Date().toISOString();
    
    return { ...MOCK_USER };
  },

  /**
   * Met à jour les préférences de l'utilisateur
   * @param {Object} preferences - Nouvelles préférences
   * @returns {Promise<Object>} Préférences mises à jour
   */
  async updatePreferences(preferences) {
    await simulateDelay();
    MOCK_USER.preferences = {
      ...MOCK_USER.preferences,
      ...preferences,
      notifications: {
        ...MOCK_USER.preferences.notifications,
        ...(preferences.notifications || {}),
      },
    };
    return { ...MOCK_USER.preferences };
  },

  /**
   * Récupère les statistiques du dashboard
   * @param {Object} options - Options (periode, etc.)
   * @returns {Promise<Object>} Statistiques du dashboard
   */
  async getDashboardStats(options = {}) {
    await simulateDelay();
    
    let stats = { ...MOCK_DASHBOARD_STATS };
    
    // Filtrage par période
    if (options.period === 'today') {
      stats.weekly = {
        tasksCompleted: [12],
        productivityScore: [85],
        activeHours: [8],
      };
    } else if (options.period === 'week') {
      // Garde les données de la semaine
    } else if (options.period === 'month') {
      // Simuler des données mensuelles
      stats.weekly = {
        tasksCompleted: [45, 38, 52, 41],
        productivityScore: [72, 68, 78, 75],
        activeHours: [32, 28, 35, 30],
      };
    }
    
    return stats;
  },

  /**
   * Récupère les statistiques globales
   * @returns {Promise<Object>} Statistiques globales
   */
  async getGlobalStats() {
    await simulateDelay();
    return {
      user: MOCK_USER.stats,
      dashboard: MOCK_DASHBOARD_STATS.overall,
      timestamp: new Date().toISOString(),
    };
  },

  /**
   * Récupère l'activité récente
   * @param {number} limit - Nombre maximum d'activités
   * @returns {Promise<Array>} Liste des activités récentes
   */
  async getRecentActivity(limit = 10) {
    await simulateDelay();
    return MOCK_DASHBOARD_STATS.recentActivity.slice(0, limit);
  },

  /**
   * Récupère les données pour les graphiques
   * @param {string} chartType - Type de graphique
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} Données pour le graphique
   */
  async getChartData(chartType, options = {}) {
    await simulateDelay();
    
    switch (chartType) {
      case 'productivity':
        return {
          labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
          datasets: [
            {
              label: 'Productivité (%)',
              data: MOCK_DASHBOARD_STATS.weekly.productivityScore,
              color: '#4F46E5',
            },
          ],
        };
        
      case 'tasks':
        return {
          labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
          datasets: [
            {
              label: 'Tâches complétées',
              data: MOCK_DASHBOARD_STATS.weekly.tasksCompleted,
              color: '#10B981',
            },
          ],
        };
        
      case 'projects':
        return {
          labels: MOCK_DASHBOARD_STATS.projects.map(p => p.name),
          datasets: [
            {
              label: 'Tâches totales',
              data: MOCK_DASHBOARD_STATS.projects.map(p => p.tasks),
              colors: MOCK_DASHBOARD_STATS.projects.map(p => p.color),
            },
            {
              label: 'Tâches complétées',
              data: MOCK_DASHBOARD_STATS.projects.map(p => p.completed),
              colors: MOCK_DASHBOARD_STATS.projects.map(p => p.color),
            },
          ],
        };
        
      default:
        throw new Error(`Type de graphique non supporté: ${chartType}`);
    }
  },

  /**
   * Simule une connexion utilisateur
   * @param {Object} credentials - Identifiants
   * @returns {Promise<Object>} Résultat de la connexion
   */
  async login(credentials) {
    await simulateDelay(500, 1500);
    
    // Simulation de validation
    if (credentials.email === 'yoann@mjoulia.com' && credentials.password === 'password123') {
      MOCK_USER.lastLogin = new Date().toISOString();
      return {
        success: true,
        user: { ...MOCK_USER },
        token: 'mock-jwt-token-' + Date.now(),
      };
    } else {
      throw new Error('Identifiants incorrects');
    }
  },

  /**
   * Simule une déconnexion
   * @returns {Promise<boolean>} True si déconnecté
   */
  async logout() {
    await simulateDelay(100, 300);
    return true;
  },

  /**
   * Vérifie si l'utilisateur est authentifié
   * @returns {Promise<boolean>} État d'authentification
   */
  async checkAuth() {
    await simulateDelay(50, 150);
    return true; // Toujours authentifié en mode mock
  },

  /**
   * Récupère les notifications de l'utilisateur
   * @returns {Promise<Array>} Liste des notifications
   */
  async getNotifications() {
    await simulateDelay();
    return [
      {
        id: 'notif-1',
        type: 'task_reminder',
        title: 'Rappel de tâche',
        message: 'La tâche "Finaliser le design system" est due aujourd\'hui',
        timestamp: '2026-06-07T09:00:00Z',
        read: false,
        icon: '⏰',
      },
      {
        id: 'notif-2',
        type: 'system',
        title: 'Mise à jour disponible',
        message: 'Une nouvelle version de l\'application est disponible',
        timestamp: '2026-06-06T18:30:00Z',
        read: true,
        icon: '🔄',
      },
      {
        id: 'notif-3',
        type: 'contact',
        title: 'Nouveau message',
        message: 'Sophie Dubois vous a envoyé un message',
        timestamp: '2026-06-06T16:45:00Z',
        read: true,
        icon: '💬',
      },
    ];
  },

  /**
   * Marque une notification comme lue
   * @param {string} notificationId - ID de la notification
   * @returns {Promise<boolean>} True si mise à jour réussie
   */
  async markNotificationAsRead(notificationId) {
    await simulateDelay();
    // Dans une vraie implémentation, on mettrait à jour le statut
    return true;
  },
};

export default userService;