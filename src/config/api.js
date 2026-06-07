/**
 * Configuration de l'API
 * Centralise les paramètres pour faciliter la migration entre environnement
 */

const API_CONFIG = {
  // URL de base de l'API backend
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  
  // Utiliser l'API réelle ou les services mock
  USE_REAL_API: true, // Forcer l'utilisation de l'API réelle pour la migration
  
  // Timeout des requêtes en millisecondes
  TIMEOUT: 10000,
  
  // Headers par défaut
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  },
  
  // Endpoints API
  ENDPOINTS: {
    AUTH: {
      REGISTER: '/auth/register',
      LOGIN: '/auth/login',
      PROFILE: '/auth/profile', // TODO: Implémenter côté backend
      LOGOUT: '/auth/logout',   // TODO: Implémenter côté backend
    },
    TASKS: {
      BASE: '/api/tasks',
      GET: (id) => `/api/tasks/${id}`,
      STATS: '/api/tasks/stats', // TODO: Implémenter côté backend
    },
    CONTACTS: {
      BASE: '/api/contacts',
      GET: (id) => `/api/contacts/${id}`,
      SEARCH: '/api/contacts/search', // TODO: Implémenter côté backend
    },
    SYNC: {
      BASE: '/api/sync',
      PENDING: '/api/sync/pending',
      CONFLICT: '/api/sync/conflict',
    },
    HEALTH: '/health',
    API_DOCS: '/api-docs',
  },
  
  // Configuration de la synchronisation hors ligne
  SYNC_CONFIG: {
    ENABLED: true,
    RETRY_INTERVAL: 5000, // 5 secondes
    MAX_RETRIES: 3,
    BATCH_SIZE: 10,
  },
  
  // Configuration de l'authentification
  AUTH_CONFIG: {
    TOKEN_STORAGE_KEY: 'mjoulia_auth_token',
    USER_STORAGE_KEY: 'mjoulia_user',
    TOKEN_REFRESH_INTERVAL: 3600000, // 1 heure en millisecondes
  },
  
  // Configuration du cache
  CACHE_CONFIG: {
    ENABLED: true,
    DEFAULT_TTL: 300000, // 5 minutes en millisecondes
    PREFIX: 'mjoulia_cache_',
  },
};

export default API_CONFIG;