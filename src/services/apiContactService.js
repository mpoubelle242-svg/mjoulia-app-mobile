/**
 * Service API réel pour la gestion des contacts
 * Utilise le backend Node.js/Express avec authentification JWT
 */

import apiClient from './apiClient';

const API_ENDPOINT = '/contacts';

const apiContactService = {
  /**
   * Configure le token d'authentification pour les appels API
   * @param {string} token - Token JWT
   */
  setAuthToken(token) {
    apiClient.setAuthToken(token);
  },

  /**
   * Configure l'URL de base de l'API
   * @param {string} baseURL - URL de base
   */
  setBaseURL(baseURL) {
    apiClient.setBaseURL(baseURL);
  },

  /**
   * Récupère tous les contacts de l'utilisateur authentifié
   * @param {Object} options - Options de filtrage et tri
   * @returns {Promise<Array>} Liste des contacts
   */
  async getAllContacts(options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINT);
      // Transformer les données de l'API vers le format attendu par le frontend
      return response.map(contact => this._mapApiContactToFrontend(contact));
    } catch (error) {
      console.error('Error fetching contacts:', error);
      throw error;
    }
  },

  /**
   * Récupère un contact par son ID
   * @param {string} id - ID du contact
   * @returns {Promise<Object>} Contact trouvé
   */
  async getContactById(id) {
    try {
      const response = await apiClient.get(`${API_ENDPOINT}/${id}`);
      return this._mapApiContactToFrontend(response);
    } catch (error) {
      console.error(`Error fetching contact ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crée un nouveau contact
   * @param {Object} contactData - Données du contact
   * @returns {Promise<Object>} Contact créé
   */
  async createContact(contactData) {
    try {
      // Transformer les données du frontend vers le format API
      const apiData = this._mapFrontendContactToApi(contactData);
      const response = await apiClient.post(API_ENDPOINT, apiData);
      return this._mapApiContactToFrontend(response);
    } catch (error) {
      console.error('Error creating contact:', error);
      throw error;
    }
  },

  /**
   * Met à jour un contact existant
   * @param {string} id - ID du contact
   * @param {Object} updates - Mises à jour à appliquer
   * @returns {Promise<Object>} Contact mis à jour
   */
  async updateContact(id, updates) {
    try {
      // Transformer les données du frontend vers le format API
      const apiData = this._mapFrontendContactToApi(updates);
      const response = await apiClient.put(`${API_ENDPOINT}/${id}`, apiData);
      return this._mapApiContactToFrontend(response);
    } catch (error) {
      console.error(`Error updating contact ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprime un contact
   * @param {string} id - ID du contact
   * @returns {Promise<boolean>} True si suppression réussie
   */
  async deleteContact(id) {
    try {
      await apiClient.delete(`${API_ENDPOINT}/${id}`);
      return true;
    } catch (error) {
      console.error(`Error deleting contact ${id}:`, error);
      throw error;
    }
  },

  /**
   * Recherche des contacts
   * @param {string} query - Terme de recherche
   * @returns {Promise<Array>} Contacts correspondants
   */
  async searchContacts(query) {
    try {
      // Utiliser l'endpoint /api/contacts/search si disponible
      if (query && query.trim() !== '') {
        const response = await apiClient.get(`${API_ENDPOINT}/search`, { q: query });
        // Transformer les données de l'API vers le format frontend
        return response.map(contact => this._mapApiContactToFrontend(contact));
      }
      
      // Sinon, retourner tous les contacts
      return await this.getAllContacts();
    } catch (error) {
      console.error('Error searching contacts:', error);
      // Fallback sur le filtrage local
      const contacts = await this.getAllContacts();
      if (!query || query.trim() === '') {
        return contacts;
      }
      
      const searchTerm = query.toLowerCase().trim();
      return contacts.filter(contact => {
        return (
          (contact.firstName && contact.firstName.toLowerCase().includes(searchTerm)) ||
          (contact.lastName && contact.lastName.toLowerCase().includes(searchTerm)) ||
          (contact.email && contact.email.toLowerCase().includes(searchTerm)) ||
          (contact.phone && contact.phone.includes(searchTerm)) ||
          (contact.company && contact.company.toLowerCase().includes(searchTerm))
        );
      });
    }
  },

  /**
   * Récupère les catégories disponibles
   * @returns {Promise<Array>} Liste des catégories
   */
  async getCategories() {
    try {
      // Pour le moment, retourner des catégories statiques
      // TODO: Implémenter un endpoint côté backend si nécessaire
      const contacts = await this.getAllContacts();
      const categories = ['client', 'collaborator', 'supplier', 'partner'];
      return categories.map(category => ({
        id: category,
        name: this._translateCategory(category),
        count: contacts.filter(c => c.category === category).length,
      }));
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fallback sur des catégories par défaut
      return [
        { id: 'client', name: 'Client', count: 0 },
        { id: 'collaborator', name: 'Collaborateur', count: 0 },
        { id: 'supplier', name: 'Fournisseur', count: 0 },
        { id: 'partner', name: 'Partenaire', count: 0 },
      ];
    }
  },

  /**
   * Transforme un contact de l'API vers le format frontend
   * @private
   */
  _mapApiContactToFrontend(apiContact) {
    // Extraire firstName et lastName du champ name
    const nameParts = apiContact.name ? apiContact.name.split(' ') : ['', ''];
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    // Générer un avatarColor basé sur l'ID
    const avatarColor = this._generateAvatarColor(apiContact.id);
    
    // Catégorie par défaut basée sur la société
    const category = apiContact.company ? 'client' : 'collaborator';
    
    // Tags par défaut
    const tags = [];
    if (apiContact.email) tags.push('email');
    if (apiContact.phone) tags.push('phone');
    
    return {
      id: apiContact.id,
      firstName,
      lastName,
      email: apiContact.email || '',
      phone: apiContact.phone || '',
      company: apiContact.company || '',
      jobTitle: '', // Non stocké dans l'API actuelle
      category,
      tags,
      notes: apiContact.notes || '',
      avatarColor,
      createdAt: apiContact.createdAt,
    };
  },

  /**
   * Transforme un contact du frontend vers le format API
   * @private
   */
  _mapFrontendContactToApi(frontendContact) {
    const name = `${frontendContact.firstName || ''} ${frontendContact.lastName || ''}`.trim();
    
    return {
      name,
      email: frontendContact.email || null,
      phone: frontendContact.phone || null,
      company: frontendContact.company || null,
      notes: frontendContact.notes || null,
    };
  },

  /**
   * Génère une couleur d'avatar basée sur un ID
   * @private
   */
  _generateAvatarColor(id) {
    const colors = [
      '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
      '#3B82F6', '#14B8A6', '#F97316', '#EC4899', '#6366F1'
    ];
    
    // Utiliser le hash de l'ID pour sélectionner une couleur
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = ((hash << 5) - hash) + id.charCodeAt(i);
      hash = hash & hash;
    }
    
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  },

  /**
   * Traduit une catégorie
   * @private
   */
  _translateCategory(category) {
    const translations = {
      'client': 'Client',
      'collaborator': 'Collaborateur',
      'supplier': 'Fournisseur',
      'partner': 'Partenaire',
    };
    return translations[category] || category;
  },

  /**
   * Récupère les statistiques des contacts
   * @returns {Promise<Object>} Statistiques
   */
  async getContactStats() {
    try {
      // Utiliser l'endpoint /api/contacts/stats pour des statistiques plus efficaces
      const response = await apiClient.get(`${API_ENDPOINT}/stats`);
      // Transformer les statistiques API vers le format frontend
      return {
        total: response.total,
        byCategory: response.byCategory,
        lastAdded: response.lastAdded,
      };
    } catch (error) {
      console.error('Error fetching contact stats:', error);
      // Fallback sur le calcul local si l'endpoint n'existe pas encore
      const contacts = await this.getAllContacts();
      const total = contacts.length;
      const byCategory = {};
      contacts.forEach(contact => {
        byCategory[contact.category] = (byCategory[contact.category] || 0) + 1;
      });
      
      const lastAdded = contacts.length > 0 ? contacts[contacts.length - 1] : null;
      
      return {
        total,
        byCategory,
        lastAdded,
      };
    }
  },
};

// Configuration initiale
// Définir l'URL de base pour l'API backend (sans /api)
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
apiContactService.setBaseURL(API_BASE_URL);

// TODO: Récupérer le token depuis le store d'authentification
// Pour les tests, on utilise un token de test valide correspondant à l'utilisateur existant
const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImUyM2JiNTJjLTYwMmQtNDI2ZC1hMmFlLTRlYTcyZmM3MmJiNiIsImVtYWlsIjoidGVzdEBtam91bGlhLmNvbSIsIm5hbWUiOiJUZXN0IFVzZXIiLCJpYXQiOjE3ODA4MDMxNDMsImV4cCI6MTc4MTQwNzk0M30.cd_5obZ_o2L1CD6grHAehJ2CVCPwT98Nie_nASxQ1Z8';
apiContactService.setAuthToken(testToken);

export default apiContactService;