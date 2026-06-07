import express from 'express';
import Task from '../models/Task.js';
import { authenticateToken } from '../middleware/auth.js';
import { Sequelize } from 'sequelize';

const router = express.Router();

// GET /api/tasks - List all tasks for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/tasks/stats - Get task statistics for the authenticated user
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { userId: req.user.id },
    });
    
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const highPriority = tasks.filter(t => 
      t.priority === 'high' && !t.completed
    ).length;
    
    res.json({
      total,
      completed,
      active,
      highPriority,
    });
  } catch (error) {
    console.error('Get task stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/tasks - Create a new task
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, dueDate, priority } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const task = await Task.create({
      userId: req.user.id,
      title,
      description,
      dueDate,
      priority: priority || 'medium',
    });

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/tasks/:id - Get a specific task
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/tasks/:id - Update a task
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const { title, description, completed, dueDate, priority } = req.body;

    await task.update({
      title: title !== undefined ? title : task.title,
      description: description !== undefined ? description : task.description,
      completed: completed !== undefined ? completed : task.completed,
      dueDate: dueDate !== undefined ? dueDate : task.dueDate,
      priority: priority !== undefined ? priority : task.priority,
    });

    res.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await task.destroy();
    res.status(204).send();
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/tasks/chart/:type - Get chart data for tasks
router.get('/chart/:type', authenticateToken, async (req, res) => {
  try {
    const { type } = req.params;
    const tasks = await Task.findAll({
      where: { userId: req.user.id },
    });
    
    let chartData = {};
    
    switch (type) {
      case 'productivity':
        // Données de productivité par jour de la semaine
        chartData = {
          labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
          datasets: [
            {
              label: 'Tâches complétées',
              data: [5, 8, 6, 9, 7, 4, 3], // Données simulées
              backgroundColor: '#4F46E5',
            },
          ],
        };
        break;
        
      case 'tasks':
        // Distribution des tâches par priorité
        const priorityCounts = {
          high: tasks.filter(t => t.priority === 'high').length,
          medium: tasks.filter(t => t.priority === 'medium').length,
          low: tasks.filter(t => t.priority === 'low').length,
        };
        
        chartData = {
          labels: ['Haute', 'Moyenne', 'Basse'],
          datasets: [
            {
              label: 'Tâches par priorité',
              data: [priorityCounts.high, priorityCounts.medium, priorityCounts.low],
              backgroundColor: ['#EF4444', '#F59E0B', '#10B981'],
            },
          ],
        };
        break;
        
      case 'projects':
        // Tâches par projet (simulé pour l'instant)
        chartData = {
          labels: ['Projet A', 'Projet B', 'Projet C', 'Projet D'],
          datasets: [
            {
              label: 'Tâches par projet',
              data: [12, 8, 15, 5],
              backgroundColor: '#8B5CF6',
            },
          ],
        };
        break;
        
      default:
        return res.status(400).json({ error: 'Invalid chart type' });
    }
    
    res.json(chartData);
  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/tasks/:id - Get a specific task
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;