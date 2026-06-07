// Mock task service for testing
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

const mockTaskService = {
  getAllTasks: jest.fn().mockResolvedValue(mockTasks),
  getTaskStats: jest.fn().mockResolvedValue({
    total: 2,
    completed: 1,
    active: 1,
    highPriority: 1,
  }),
  createTask: jest.fn().mockImplementation((taskData) => {
    const newTask = {
      id: '3',
      ...taskData,
      createdAt: new Date().toISOString(),
    };
    return Promise.resolve(newTask);
  }),
  updateTask: jest.fn().mockImplementation((id, changes) => {
    const task = mockTasks.find(t => t.id === id);
    if (!task) throw new Error('Task not found');
    const updatedTask = { ...task, ...changes };
    return Promise.resolve(updatedTask);
  }),
  deleteTask: jest.fn().mockResolvedValue(),
  toggleTask: jest.fn().mockResolvedValue(),
};

export const getTaskService = jest.fn().mockReturnValue(mockTaskService);