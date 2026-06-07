// Mock the services module before importing the slice
jest.mock('../../services', () => require('../../services/__mocks__'));

import tasksReducer, {
  fetchTasks,
  addTask,
  updateTask,
  deleteTask,
  toggleTask,
  setFilter,
  setSortBy,
  clearCompleted,
  selectAllTasks,
  selectFilteredTasks,
  selectActiveTasksCount,
  selectCompletedTasksCount,
} from '../tasksSlice';

describe('tasksSlice', () => {
  const initialState = {
    ids: [],
    entities: {},
    loading: false,
    error: null,
    filter: 'all',
    sortBy: 'dueDate',
    stats: {
      total: 0,
      completed: 0,
      active: 0,
      highPriority: 0,
    },
  };

  it('should return initial state', () => {
    expect(tasksReducer(undefined, { type: undefined })).toEqual(initialState);
  });

  it('should handle setFilter', () => {
    const state = tasksReducer(initialState, setFilter('active'));
    expect(state.filter).toBe('active');
  });

  it('should handle setSortBy', () => {
    const state = tasksReducer(initialState, setSortBy('priority'));
    expect(state.sortBy).toBe('priority');
  });

  describe('async thunks', () => {
    const mockTasks = [
      {
        id: '1',
        title: 'Task 1',
        description: 'Description 1',
        completed: false,
        priority: 'high',
        dueDate: '2026-06-07',
        project: 'Mjoulia',
        createdAt: '2026-06-01T10:00:00Z',
      },
      {
        id: '2',
        title: 'Task 2',
        description: 'Description 2',
        completed: true,
        priority: 'medium',
        dueDate: '2026-06-06',
        project: 'Mjoulia',
        createdAt: '2026-06-01T09:00:00Z',
      },
    ];

    it('should handle fetchTasks.pending', () => {
      const action = { type: fetchTasks.pending.type };
      const state = tasksReducer(initialState, action);
      expect(state.loading).toBe(true);
      expect(state.error).toBe(null);
    });

    it('should handle fetchTasks.fulfilled', () => {
      const action = { type: fetchTasks.fulfilled.type, payload: mockTasks };
      const state = tasksReducer(initialState, action);
      expect(state.loading).toBe(false);
      expect(state.ids).toEqual(['1', '2']);
      expect(state.entities['1']).toEqual(mockTasks[0]);
      expect(state.entities['2']).toEqual(mockTasks[1]);
    });

    it('should handle addTask.fulfilled', () => {
      const newTask = {
        id: '3',
        title: 'New Task',
        description: 'New Description',
        completed: false,
        priority: 'low',
        dueDate: '2026-06-10',
        project: 'Mjoulia',
        createdAt: '2026-06-02T10:00:00Z',
      };
      const action = { type: addTask.fulfilled.type, payload: newTask };
      const state = tasksReducer(
        {
          ...initialState,
          ids: ['1', '2'],
          entities: { '1': mockTasks[0], '2': mockTasks[1] },
        },
        action
      );
      expect(state.ids).toEqual(['1', '2', '3']);
      expect(state.entities['3']).toEqual(newTask);
    });

    it('should handle updateTask.fulfilled', () => {
      const updatedTask = { id: '1', changes: { title: 'Updated Title' } };
      const action = { type: updateTask.fulfilled.type, payload: updatedTask };
      const state = tasksReducer(
        {
          ...initialState,
          ids: ['1', '2'],
          entities: { '1': mockTasks[0], '2': mockTasks[1] },
        },
        action
      );
      expect(state.entities['1'].title).toBe('Updated Title');
    });

    it('should handle deleteTask.fulfilled', () => {
      const action = { type: deleteTask.fulfilled.type, payload: '1' };
      const state = tasksReducer(
        {
          ...initialState,
          ids: ['1', '2'],
          entities: { '1': mockTasks[0], '2': mockTasks[1] },
        },
        action
      );
      expect(state.ids).toEqual(['2']);
      expect(state.entities['1']).toBeUndefined();
    });

    it('should handle toggleTask.fulfilled', () => {
      const action = { type: toggleTask.fulfilled.type, payload: '1' };
      const state = tasksReducer(
        {
          ...initialState,
          ids: ['1', '2'],
          entities: { '1': mockTasks[0], '2': mockTasks[1] },
        },
        action
      );
      expect(state.entities['1'].completed).toBe(true);
    });
  });

  describe('clearCompleted', () => {
    it('should remove all completed tasks', () => {
      const state = {
        ...initialState,
        ids: ['1', '2', '3'],
        entities: {
          '1': { id: '1', completed: false },
          '2': { id: '2', completed: true },
          '3': { id: '3', completed: true },
        },
      };
      const newState = tasksReducer(state, clearCompleted());
      expect(newState.ids).toEqual(['1']);
      expect(newState.entities['2']).toBeUndefined();
      expect(newState.entities['3']).toBeUndefined();
    });
  });

  describe('selectors', () => {
    const state = {
      tasks: {
        ids: ['1', '2', '3'],
        entities: {
          '1': { id: '1', completed: false, title: 'Task 1' },
          '2': { id: '2', completed: true, title: 'Task 2' },
          '3': { id: '3', completed: false, title: 'Task 3' },
        },
        filter: 'all',
        sortBy: 'dueDate',
        loading: false,
        error: null,
      },
    };

    it('selectAllTasks should return all tasks', () => {
      expect(selectAllTasks(state)).toEqual([
        { id: '1', completed: false, title: 'Task 1' },
        { id: '2', completed: true, title: 'Task 2' },
        { id: '3', completed: false, title: 'Task 3' },
      ]);
    });

    it('selectFilteredTasks should filter by active', () => {
      const activeState = { ...state, tasks: { ...state.tasks, filter: 'active' } };
      expect(selectFilteredTasks(activeState)).toEqual([
        { id: '1', completed: false, title: 'Task 1' },
        { id: '3', completed: false, title: 'Task 3' },
      ]);
    });

    it('selectFilteredTasks should filter by completed', () => {
      const completedState = { ...state, tasks: { ...state.tasks, filter: 'completed' } };
      expect(selectFilteredTasks(completedState)).toEqual([
        { id: '2', completed: true, title: 'Task 2' },
      ]);
    });

    it('selectActiveTasksCount should count active tasks', () => {
      expect(selectActiveTasksCount(state)).toBe(2);
    });

    it('selectCompletedTasksCount should count completed tasks', () => {
      expect(selectCompletedTasksCount(state)).toBe(1);
    });
  });
});