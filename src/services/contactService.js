/**
 * Service mock pour la gestion des contacts
 * Simule une API backend avec délais réalistes
 */

const MOCK_CONTACTS = [
  {
    id: '1',
    firstName: 'Alexandre',
    lastName: 'Martin',
    email: 'alexandre.martin@example.com',
    phone: '+33 6 12 34 56 78',
    company: 'TechCorp',
    jobTitle: 'CTO',
    category: 'client',
    tags: ['important', 'frequent'],
    notes: 'Aime les réunions courtes et ciblées',
    avatarColor: '#4F46E5',
    createdAt: '2026-05-15T09:00:00Z',
  },
  {
    id: '2',
    firstName: 'Sophie',
    lastName: 'Dubois',
    email: 'sophie.dubois@creative.com',
    phone: '+33 6 23 45 67 89',
    company: 'Creative Agency',
    jobTitle: 'Directrice Artistique',
    category: 'collaborator',
    tags: ['design', 'creative'],
    notes: 'Excellent sens du design, très créative',
    avatarColor: '#10B981',
    createdAt: '2026-05-16T11:00:00Z',
  },
  {
    id: '3',
    firstName: 'Thomas',
    lastName: 'Leroy',
    email: 'thomas.leroy@devstudio.com',
    phone: '+33 6 34 56 78 90',
    company: 'DevStudio',
    jobTitle: 'Lead Developer',
    category: 'supplier',
    tags: ['technical', 'reliable'],
    notes: 'Expert React Native, très réactif',
    avatarColor: '#F59E0B',
    createdAt: '2026-05-17T14:00:00Z',
  },
  {
    id: '4',
    firstName: 'Julie',
    lastName: 'Bernard',
    email: 'julie.bernard@startup.io',
    phone: '+33 6 45 67 89 01',
    company: 'Startup.io',
    jobTitle: 'Product Manager',
    category: 'client',
    tags: ['product', 'strategic'],
    notes: 'Très orientée produit, bonne vision',
    avatarColor: '#8B5CF6',
    createdAt: '2026-05-18T10:00:00Z',
  },
  {
    id: '5',
    firstName: 'Marc',
    lastName: 'Petit',
    email: 'marc.petit@consulting.fr',
    phone: '+33 6 56 78 90 12',
    company: 'Consulting Group',
    jobTitle: 'Senior Consultant',
    category: 'partner',
    tags: ['business', 'advisor'],
    notes: 'Excellent conseiller stratégique',
    avatarColor: '#EF4444',
    createdAt: '2026-05-19T16:00:00Z',
  },
  {
    id: '6',
    firstName: 'Isabelle',
    lastName: 'Moreau',
    email: 'isabelle.moreau@design.co',
    phone: '+33 6 67 89 01 23',
    company: 'Design Co',
    jobTitle: 'UX Designer',
    category: 'collaborator',
    tags: ['ux', 'research'],
    notes: 'Spécialiste en recherche utilisateur',
    avatarColor: '#3B82F6',
    createdAt: '2026-05-20T13:00:00Z',
  },
  {
    id: '7',
    firstName: 'David',
    lastName: 'Robert',
    email: 'david.robert@techlabs.com',
    phone: '+33 6 78 90 12 34',
    company: 'TechLabs',
    jobTitle: 'Head of Engineering',
    category: 'client',
    tags: ['technical', 'decision-maker'],
    notes: 'Prend les décisions techniques rapidement',
    avatarColor: '#14B8A6',
    createdAt: '2026-05-21T15:00:00Z',
  },
  {
    id: '8',
    firstName: 'Caroline',
    lastName: 'Simon',
    email: 'caroline.simon@agency.digital',
    phone: '+33 6 89 01 23 45',
    company: 'Digital Agency',
    jobTitle: 'Marketing Director',
    category: 'partner',
    tags: ['marketing', 'growth'],
    notes: 'Excellente en stratégie marketing digitale',
    avatarColor: '#F97316',
    createdAt: '2026-05-22T09:00:00Z',
  },
];

const simulateDelay = (min = 200, max = 800) => {
  return new Promise(resolve => {
    setTimeout(resolve, Math.random() * (max - min) + min);
  });
};

const contactService = {
  /**
   * Récupère tous les contacts
   * @param {Object} options - Options de filtrage et recherche
   * @returns {Promise<Array>} Liste des contacts
   */
  async getAllContacts(options = {}) {
    await simulateDelay();
    
    let contacts = [...MOCK_CONTACTS];
    
    // Recherche par texte
    if (options.search) {
      const searchLower = options.search.toLowerCase();
      contacts = contacts.filter(contact => 
        contact.firstName.toLowerCase().includes(searchLower) ||
        contact.lastName.toLowerCase().includes(searchLower) ||
        contact.email.toLowerCase().includes(searchLower) ||
        contact.company.toLowerCase().includes(searchLower) ||
        contact.jobTitle.toLowerCase().includes(searchLower)
      );
    }
    
    // Filtrage par catégorie
    if (options.category && options.category !== 'all') {
      contacts = contacts.filter(contact => contact.category === options.category);
    }
    
    // Tri
    if (options.sortBy === 'name') {
      contacts.sort((a, b) => 
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      );
    } else if (options.sortBy === 'company') {
      contacts.sort((a, b) => a.company.localeCompare(b.company));
    } else if (options.sortBy === 'recent') {
      contacts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    // Pagination simulée
    if (options.page && options.limit) {
      const start = (options.page - 1) * options.limit;
      const end = start + options.limit;
      contacts = contacts.slice(start, end);
    }
    
    return contacts;
  },

  /**
   * Récupère un contact par son ID
   * @param {string} id - ID du contact
   * @returns {Promise<Object>} Contact trouvé
   */
  async getContactById(id) {
    await simulateDelay();
    const contact = MOCK_CONTACTS.find(c => c.id === id);
    if (!contact) {
      throw new Error(`Contact avec ID ${id} non trouvé`);
    }
    return contact;
  },

  /**
   * Crée un nouveau contact
   * @param {Object} contactData - Données du contact
   * @returns {Promise<Object>} Contact créé
   */
  async createContact(contactData) {
    await simulateDelay();
    const newContact = {
      id: Date.now().toString(),
      ...contactData,
      avatarColor: getRandomColor(),
      createdAt: new Date().toISOString(),
    };
    MOCK_CONTACTS.push(newContact);
    return newContact;
  },

  /**
   * Met à jour un contact existant
   * @param {string} id - ID du contact
   * @param {Object} updates - Mises à jour à appliquer
   * @returns {Promise<Object>} Contact mis à jour
   */
  async updateContact(id, updates) {
    await simulateDelay();
    const index = MOCK_CONTACTS.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error(`Contact avec ID ${id} non trouvé`);
    }
    MOCK_CONTACTS[index] = { ...MOCK_CONTACTS[index], ...updates };
    return MOCK_CONTACTS[index];
  },

  /**
   * Supprime un contact
   * @param {string} id - ID du contact
   * @returns {Promise<boolean>} True si suppression réussie
   */
  async deleteContact(id) {
    await simulateDelay();
    const index = MOCK_CONTACTS.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error(`Contact avec ID ${id} non trouvé`);
    }
    MOCK_CONTACTS.splice(index, 1);
    return true;
  },

  /**
   * Récupère les statistiques des contacts
   * @returns {Promise<Object>} Statistiques
   */
  async getContactStats() {
    await simulateDelay();
    const total = MOCK_CONTACTS.length;
    const byCategory = {};
    MOCK_CONTACTS.forEach(contact => {
      byCategory[contact.category] = (byCategory[contact.category] || 0) + 1;
    });
    
    return {
      total,
      byCategory,
      lastAdded: MOCK_CONTACTS.length > 0 ? 
        MOCK_CONTACTS[MOCK_CONTACTS.length - 1].createdAt : null,
    };
  },

  /**
   * Recherche des contacts
   * @param {string} query - Terme de recherche
   * @returns {Promise<Array>} Contacts correspondants
   */
  async searchContacts(query) {
    await simulateDelay();
    const queryLower = query.toLowerCase();
    return MOCK_CONTACTS.filter(contact => 
      contact.firstName.toLowerCase().includes(queryLower) ||
      contact.lastName.toLowerCase().includes(queryLower) ||
      contact.email.toLowerCase().includes(queryLower) ||
      contact.company.toLowerCase().includes(queryLower) ||
      contact.jobTitle.toLowerCase().includes(queryLower) ||
      (contact.tags && contact.tags.some(tag => tag.toLowerCase().includes(queryLower)))
    );
  },

  /**
   * Récupère les catégories disponibles
   * @returns {Promise<Array>} Liste des catégories
   */
  async getCategories() {
    await simulateDelay(100, 300);
    const categories = [...new Set(MOCK_CONTACTS.map(c => c.category))];
    return categories.map(category => ({
      id: category,
      name: translateCategory(category),
      count: MOCK_CONTACTS.filter(c => c.category === category).length,
    }));
  },
};

// Fonctions utilitaires
function getRandomColor() {
  const colors = [
    '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#3B82F6', '#14B8A6', '#F97316', '#EC4899', '#6366F1'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

function translateCategory(category) {
  const translations = {
    'client': 'Client',
    'collaborator': 'Collaborateur',
    'supplier': 'Fournisseur',
    'partner': 'Partenaire',
  };
  return translations[category] || category;
}

export default contactService;