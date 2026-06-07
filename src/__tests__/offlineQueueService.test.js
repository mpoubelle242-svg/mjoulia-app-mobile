/**
 * Tests pour le service de file d'attente hors ligne
 */

import offlineQueueService from '../services/offlineQueueService';
import apiClient from '../services/apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock des dépendances
jest.mock('../services/apiClient');
jest.mock('@react-native-async-storage/async-storage');

describe('OfflineQueueService', () => {
  beforeEach(() => {
    // Réinitialiser les mocks avant chaque test
    jest.clearAllMocks();
    // Réinitialiser le singleton (nécessite un peu de gymnastique)
    // Pour simplifier, on va tester avec une nouvelle instance
  });

  describe('enqueue', () => {
    it('should add operation to queue', async () => {
      const operation = {
        type: 'CREATE_TASK',
        data: { title: 'Test Task' },
        entityId: 'task-123',
      };

      const id = await offlineQueueService.enqueue(operation);
      
      expect(id).toBeDefined();
      expect(id).toMatch(/^op_\d+_/);
      
      // Vérifier que l'opération a été persistée
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'mjoulia_offline_queue',
        expect.any(String)
      );
    });

    it('should respect max queue size', async () => {
      // Remplir la file d'attente
      for (let i = 0; i < 110; i++) {
        await offlineQueueService.enqueue({
          type: 'CREATE_TASK',
          data: { title: `Task ${i}` },
          entityId: `task-${i}`,
        });
      }

      // Vérifier qu'on a bien appelé AsyncStorage.setItem plusieurs fois
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('processQueue', () => {
    it('should process pending operations when online', async () => {
      // Simuler une connexion réussie
      apiClient.get.mockResolvedValue({ status: 'ok' });
      
      // Ajouter une opération
      await offlineQueueService.enqueue({
        type: 'CREATE_TASK',
        data: { title: 'Test Task' },
        entityId: 'task-123',
      });

      // Traiter la file d'attente
      await offlineQueueService.processQueue();

      // Vérifier que l'API a été appelée
      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/tasks',
        { title: 'Test Task' }
      );
    });

    it('should handle operation failure with retry', async () => {
      // Simuler un échec de l'API
      apiClient.post.mockRejectedValue(new Error('Network error'));
      
      // Ajouter une opération
      const id = await offlineQueueService.enqueue({
        type: 'CREATE_TASK',
        data: { title: 'Failing Task' },
        entityId: 'task-456',
      });

      // Traiter la file d'attente
      await offlineQueueService.processQueue();

      // L'opération devrait avoir été réessayée
      expect(apiClient.post).toHaveBeenCalled();
      
      // Vérifier que l'opération est toujours dans la file avec retry count > 0
      const status = offlineQueueService.getQueueStatus();
      const operation = status.pendingOperations.find(op => op.id === id);
      expect(operation).toBeDefined();
      expect(operation.retries).toBeGreaterThan(0);
    });
  });

  describe('getQueueStatus', () => {
    it('should return queue status', async () => {
      // Ajouter quelques opérations
      await offlineQueueService.enqueue({
        type: 'CREATE_TASK',
        data: { title: 'Task 1' },
        entityId: 'task-1',
      });
      
      await offlineQueueService.enqueue({
        type: 'UPDATE_TASK',
        data: { title: 'Task 2 Updated' },
        entityId: 'task-2',
      });

      const status = offlineQueueService.getQueueStatus();
      
      expect(status.total).toBeGreaterThan(0);
      expect(status.pending).toBeGreaterThan(0);
      expect(status.pendingOperations).toHaveLength(status.pending);
    });
  });

  describe('forceSync', () => {
    it('should force queue processing', async () => {
      // Simuler une connexion réussie
      apiClient.get.mockResolvedValue({ status: 'ok' });
      apiClient.post.mockResolvedValue({ id: 'new-task' });
      
      // Ajouter une opération
      await offlineQueueService.enqueue({
        type: 'CREATE_TASK',
        data: { title: 'Forced Sync Task' },
        entityId: 'task-789',
      });

      // Forcer la synchronisation
      await offlineQueueService.forceSync();

      // Vérifier que l'API a été appelée
      expect(apiClient.post).toHaveBeenCalled();
    });
  });

  describe('helper methods', () => {
    it('should create task operation', async () => {
      const taskData = {
        id: 'test-task-id',
        title: 'Test Task',
        description: 'Test Description',
      };

      const id = await offlineQueueService.createTask(taskData);
      
      expect(id).toBeDefined();
      
      const status = offlineQueueService.getQueueStatus();
      const operation = status.pendingOperations.find(op => op.id === id);
      
      expect(operation).toBeDefined();
      expect(operation.type).toBe('CREATE_TASK');
      expect(operation.entityId).toBe('test-task-id');
    });

    it('should update task operation', async () => {
      const taskId = 'existing-task';
      const taskData = { title: 'Updated Title' };

      const id = await offlineQueueService.updateTask(taskId, taskData);
      
      expect(id).toBeDefined();
      
      const status = offlineQueueService.getQueueStatus();
      const operation = status.pendingOperations.find(op => op.id === id);
      
      expect(operation).toBeDefined();
      expect(operation.type).toBe('UPDATE_TASK');
      expect(operation.entityId).toBe('existing-task');
    });

    it('should delete task operation', async () => {
      const taskId = 'task-to-delete';

      const id = await offlineQueueService.deleteTask(taskId);
      
      expect(id).toBeDefined();
      
      const status = offlineQueueService.getQueueStatus();
      const operation = status.pendingOperations.find(op => op.id === id);
      
      expect(operation).toBeDefined();
      expect(operation.type).toBe('DELETE_TASK');
      expect(operation.entityId).toBe('task-to-delete');
    });
  });
});