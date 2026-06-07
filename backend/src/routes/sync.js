import express from 'express';
import Task from '../models/Task.js';
import Contact from '../models/Contact.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// POST /api/sync - Synchronize local data with cloud
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { tasks, contacts, lastSync } = req.body;
    const userId = req.user.id;

    const results = {
      tasks: { created: 0, updated: 0, deleted: 0, conflicts: [] },
      contacts: { created: 0, updated: 0, deleted: 0, conflicts: [] },
      serverTime: new Date().toISOString(),
    };

    // Sync tasks
    if (tasks && Array.isArray(tasks)) {
      for (const taskData of tasks) {
        try {
          if (taskData._deleted) {
            // Delete task if exists
            await Task.destroy({
              where: { id: taskData.id, userId },
            });
            results.tasks.deleted++;
          } else if (taskData.id) {
            // Update or create task
            const existing = await Task.findOne({
              where: { id: taskData.id, userId },
            });

            if (existing) {
              // Conflict resolution based on updatedAt
              const clientUpdated = new Date(taskData.updatedAt || taskData.createdAt);
              const serverUpdated = new Date(existing.updatedAt);

              if (clientUpdated > serverUpdated) {
                await existing.update({
                  title: taskData.title,
                  description: taskData.description,
                  completed: taskData.completed,
                  dueDate: taskData.dueDate,
                  priority: taskData.priority,
                  updatedAt: clientUpdated,
                });
                results.tasks.updated++;
              } else if (clientUpdated < serverUpdated) {
                results.tasks.conflicts.push({
                  id: taskData.id,
                  type: 'task',
                  message: 'Server has newer version',
                  serverVersion: existing,
                  clientVersion: taskData,
                });
              }
            } else {
              // Create new task
              await Task.create({
                id: taskData.id,
                userId,
                title: taskData.title,
                description: taskData.description,
                completed: taskData.completed,
                dueDate: taskData.dueDate,
                priority: taskData.priority,
                createdAt: taskData.createdAt,
                updatedAt: taskData.updatedAt || taskData.createdAt,
              });
              results.tasks.created++;
            }
          }
        } catch (error) {
          console.error('Error syncing task:', error);
          // Continue with other tasks
        }
      }
    }

    // Sync contacts
    if (contacts && Array.isArray(contacts)) {
      for (const contactData of contacts) {
        try {
          if (contactData._deleted) {
            // Delete contact if exists
            await Contact.destroy({
              where: { id: contactData.id, userId },
            });
            results.contacts.deleted++;
          } else if (contactData.id) {
            // Update or create contact
            const existing = await Contact.findOne({
              where: { id: contactData.id, userId },
            });

            if (existing) {
              // Conflict resolution based on updatedAt
              const clientUpdated = new Date(contactData.updatedAt || contactData.createdAt);
              const serverUpdated = new Date(existing.updatedAt);

              if (clientUpdated > serverUpdated) {
                await existing.update({
                  name: contactData.name,
                  email: contactData.email,
                  phone: contactData.phone,
                  company: contactData.company,
                  notes: contactData.notes,
                  updatedAt: clientUpdated,
                });
                results.contacts.updated++;
              } else if (clientUpdated < serverUpdated) {
                results.contacts.conflicts.push({
                  id: contactData.id,
                  type: 'contact',
                  message: 'Server has newer version',
                  serverVersion: existing,
                  clientVersion: contactData,
                });
              }
            } else {
              // Create new contact
              await Contact.create({
                id: contactData.id,
                userId,
                name: contactData.name,
                email: contactData.email,
                phone: contactData.phone,
                company: contactData.company,
                notes: contactData.notes,
                createdAt: contactData.createdAt,
                updatedAt: contactData.updatedAt || contactData.createdAt,
              });
              results.contacts.created++;
            }
          }
        } catch (error) {
          console.error('Error syncing contact:', error);
          // Continue with other contacts
        }
      }
    }

    // Return current server state for client to merge
    const serverTasks = await Task.findAll({
      where: { userId },
      order: [['updatedAt', 'DESC']],
    });

    const serverContacts = await Contact.findAll({
      where: { userId },
      order: [['updatedAt', 'DESC']],
    });

    res.json({
      ...results,
      serverTasks,
      serverContacts,
      lastSync: results.serverTime,
    });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;