import express from 'express';
import Contact from '../models/Contact.js';
import { authenticateToken } from '../middleware/auth.js';
import { Sequelize } from 'sequelize';

const router = express.Router();

// GET /api/contacts - List all contacts for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const contacts = await Contact.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/contacts/stats - Get contact statistics for the authenticated user
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const contacts = await Contact.findAll({
      where: { userId: req.user.id },
    });
    
    const total = contacts.length;
    const byCategory = {};
    
    // Catégoriser par entreprise (simplifié)
    contacts.forEach(contact => {
      const category = contact.company || 'Autres';
      byCategory[category] = (byCategory[category] || 0) + 1;
    });
    
    // Dernier contact ajouté
    const lastAdded = contacts.length > 0 
      ? {
          id: contacts[0].id,
          name: contacts[0].name,
          email: contacts[0].email,
          createdAt: contacts[0].createdAt,
        }
      : null;
    
    res.json({
      total,
      byCategory,
      lastAdded,
    });
  } catch (error) {
    console.error('Get contact stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/contacts - Create a new contact
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone, company, notes } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const contact = await Contact.create({
      userId: req.user.id,
      name,
      email,
      phone,
      company,
      notes,
    });

    res.status(201).json(contact);
  } catch (error) {
    console.error('Create contact error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/contacts/:id - Get a specific contact
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const contact = await Contact.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    res.json(contact);
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/contacts/:id - Update a contact
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const contact = await Contact.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    const { name, email, phone, company, notes } = req.body;

    await contact.update({
      name: name !== undefined ? name : contact.name,
      email: email !== undefined ? email : contact.email,
      phone: phone !== undefined ? phone : contact.phone,
      company: company !== undefined ? company : contact.company,
      notes: notes !== undefined ? notes : contact.notes,
    });

    res.json(contact);
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/contacts/:id - Delete a contact
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const contact = await Contact.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    await contact.destroy();
    res.status(204).send();
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/contacts/search - Search contacts by name, email, or company
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    
    console.log('Search query:', q, 'user:', req.user.id);
    
    if (!q || q.trim() === '') {
      // Si pas de query, retourner tous les contacts
      const contacts = await Contact.findAll({
        where: { userId: req.user.id },
        order: [['name', 'ASC']],
      });
      return res.json(contacts);
    }
    
    const contacts = await Contact.findAll({
      where: {
        userId: req.user.id,
        [Sequelize.Op.or]: [
          { name: { [Sequelize.Op.like]: `%${q}%` } },
          { email: { [Sequelize.Op.like]: `%${q}%` } },
          { company: { [Sequelize.Op.like]: `%${q}%` } },
        ],
      },
      order: [['name', 'ASC']],
      limit: 50,
    });
    

    
    res.json(contacts);
    
    console.log('Search query:', q, 'results:', contacts.length);
    
    res.json(contacts);
  } catch (error) {
    console.error('Search contacts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;