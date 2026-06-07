import express from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import User from '../models/User.js';
import { sequelize } from '../models/index.js';

dotenv.config();

const router = express.Router();

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const user = await User.create({ email, password, name });

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await user.validPassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /auth/profile - Get current user profile
router.get('/profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token required' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'email', 'name', 'createdAt', 'updatedAt'],
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /auth/dashboard-stats - Get dashboard statistics for current user
router.get('/dashboard-stats', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token required' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Statistiques simulées pour le moment
    const stats = {
      overall: {
        totalTasks: 42,
        completedTasks: 28,
        pendingTasks: 14,
        completionRate: 66,
        averageCompletionTime: '2h 15m',
      },
      user: {
        totalTasksCreated: 42,
        tasksCompletedThisWeek: 12,
        contactsAdded: 18,
        activeProjects: 3,
        productivityScore: 85,
      },
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /auth/recent-activity - Get recent user activity
router.get('/recent-activity', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token required' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Activité récente simulée
    const recentActivity = [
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
    ];
    
    res.json(recentActivity);
  } catch (error) {
    console.error('Get recent activity error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;