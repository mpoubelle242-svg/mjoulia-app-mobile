/**
 * Client API configurable pour les appels HTTP
 * Gère l'authentification, les intercepteurs et la configuration
 */

import API_CONFIG from '../config/api';

const CLIENT_CONFIG = {
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
};

class ApiClient {
  constructor(config = {}) {
    this.config = { ...CLIENT_CONFIG, ...config };
    this.interceptors = {
      request: [],
      response: [],
    };
  }

  /**
   * Configure l'URL de base de l'API
   * @param {string} baseURL - URL de base
   */
  setBaseURL(baseURL) {
    this.config.baseURL = baseURL;
  }

  /**
   * Définit le token d'authentification
   * @param {string} token - Token JWT
   */
  setAuthToken(token) {
    if (token) {
      this.config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete this.config.headers.Authorization;
    }
  }

  /**
   * Ajoute un intercepteur de requête
   * @param {Function} interceptor - Fonction d'interception
   */
  addRequestInterceptor(interceptor) {
    this.interceptors.request.push(interceptor);
  }

  /**
   * Ajoute un intercepteur de réponse
   * @param {Function} interceptor - Fonction d'interception
   */
  addResponseInterceptor(interceptor) {
    this.interceptors.response.push(interceptor);
  }

  /**
   * Exécute une requête HTTP
   * @param {string} method - Méthode HTTP
   * @param {string} endpoint - Endpoint de l'API
   * @param {Object} data - Données de la requête
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} Réponse de l'API
   */
  async request(method, endpoint, data = null, options = {}) {
    const url = `${this.config.baseURL}${endpoint}`;
    const requestOptions = {
      method,
      headers: { ...this.config.headers, ...options.headers },
      timeout: options.timeout || this.config.timeout,
      signal: options.signal,
    };

    if (data) {
      requestOptions.body = JSON.stringify(data);
    }

    // Appliquer les intercepteurs de requête
    let processedOptions = requestOptions;
    for (const interceptor of this.interceptors.request) {
      processedOptions = await interceptor(processedOptions);
    }

    try {
      const response = await fetch(url, processedOptions);
      
      // Appliquer les intercepteurs de réponse
      let processedResponse = response;
      for (const interceptor of this.interceptors.response) {
        processedResponse = await interceptor(processedResponse);
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error(`API request failed: ${method} ${endpoint}`, error);
      throw error;
    }
  }

  /**
   * Méthode GET
   * @param {string} endpoint - Endpoint de l'API
   * @param {Object} params - Paramètres de requête
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} Réponse de l'API
   */
  get(endpoint, params = null, options = {}) {
    let url = endpoint;
    if (params) {
      const queryString = new URLSearchParams(params).toString();
      url += `?${queryString}`;
    }
    return this.request('GET', url, null, options);
  }

  /**
   * Méthode POST
   * @param {string} endpoint - Endpoint de l'API
   * @param {Object} data - Données à envoyer
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} Réponse de l'API
   */
  post(endpoint, data, options = {}) {
    return this.request('POST', endpoint, data, options);
  }

  /**
   * Méthode PUT
   * @param {string} endpoint - Endpoint de l'API
   * @param {Object} data - Données à envoyer
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} Réponse de l'API
   */
  put(endpoint, data, options = {}) {
    return this.request('PUT', endpoint, data, options);
  }

  /**
   * Méthode PATCH
   * @param {string} endpoint - Endpoint de l'API
   * @param {Object} data - Données à envoyer
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} Réponse de l'API
   */
  patch(endpoint, data, options = {}) {
    return this.request('PATCH', endpoint, data, options);
  }

  /**
   * Méthode DELETE
   * @param {string} endpoint - Endpoint de l'API
   * @param {Object} data - Données à envoyer
   * @param {Object} options - Options supplémentaires
   * @returns {Promise<Object>} Réponse de l'API
   */
  delete(endpoint, data = null, options = {}) {
    return this.request('DELETE', endpoint, data, options);
  }
}

// Instance globale partagée
const apiClient = new ApiClient();

// Intercepteur pour simuler les délais en mode développement
if (process.env.NODE_ENV === 'development') {
  apiClient.addRequestInterceptor(async (options) => {
    // Simuler un petit délai pour les requêtes
    await new Promise(resolve => setTimeout(resolve, 100));
    return options;
  });

  apiClient.addResponseInterceptor(async (response) => {
    // Simuler des erreurs aléatoires en mode développement
    if (Math.random() < 0.1) { // 10% de chance d'erreur
      throw new Error('Erreur réseau simulée');
    }
    return response;
  });
}

// Intercepteur pour gérer les erreurs communes
try {
  const { store } = require('../store');
  
  apiClient.addResponseInterceptor(async (response) => {
    if (response.status === 401) {
      // Gérer l'expiration du token
      console.warn('Session expirée, redirection vers la connexion');
      // Dispatch une action pour déconnecter l'utilisateur
      store.dispatch({ type: 'auth/logout' });
    }
    
    if (response.status === 403) {
      console.warn('Accès interdit');
    }
    
    if (response.status === 404) {
      console.warn('Ressource non trouvée');
    }
    
    if (response.status >= 500) {
      console.error('Erreur serveur');
    }
    
    return response;
  });
} catch (error) {
  // Store non disponible, on définit un intercepteur de base
  apiClient.addResponseInterceptor(async (response) => {
    if (response.status === 401) {
      console.warn('Session expirée');
    }
    return response;
  });
}

export { ApiClient };
export default apiClient;