/**
 * Factory pour obtenir les services appropriés (mock vs API réelle)
 * Basé sur la configuration USE_REAL_API
 */

import API_CONFIG from './config/api';
import apiTaskService from './services/apiTaskService';
import apiContactService from './services/apiContactService';
import apiUserService from './services/apiUserService';
import taskService from './services/taskService';
import contactService from './services/contactService';
import userService from './services/userService';

/**
 * Retourne le service de tâches approprié
 * @returns {Object} Service de tâches (mock ou API)
 */
export function getTaskService() {
  return API_CONFIG.USE_REAL_API ? apiTaskService : taskService;
}

/**
 * Retourne le service de contacts approprié
 * @returns {Object} Service de contacts (mock ou API)
 */
export function getContactService() {
  return API_CONFIG.USE_REAL_API ? apiContactService : contactService;
}

/**
 * Retourne le service d'utilisateurs approprié
 * @returns {Object} Service d'utilisateurs (mock ou API)
 */
export function getUserService() {
  return API_CONFIG.USE_REAL_API ? apiUserService : userService;
}