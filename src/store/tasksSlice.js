import { createSlice, createAsyncThunk, createEntityAdapter } from '@reduxjs/toolkit';
import { getTaskService } from '../services';

const tasksAdapter = createEntityAdapter({
  selectId: (task) => task.id,
  sortComparer: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
});

const initialState = tasksAdapter.getInitialState({
  loading: false,
  error: null,
  filter: 'all', // 'all', 'active', 'completed'
  sortBy: 'dueDate', // 'dueDate', 'priority', 'createdAt'
  stats: {
    total: 0,
    completed: 0,
    active: 0,
    highPriority: 0,
  },
});

export const fetchTasks = createAsyncThunk('tasks/fetchTasks', async (options = {}, { getState }) => {
  const { filter, sortBy } = getState().tasks;
  const mergedOptions = { filter, sortBy, ...options };
  const taskService = getTaskService();
  return await taskService.getAllTasks(mergedOptions);
});

export const fetchTaskStats = createAsyncThunk('tasks/fetchTaskStats', async () => {
  const taskService = getTaskService();
  return await taskService.getTaskStats();
});

export const addTask = createAsyncThunk('tasks/addTask', async (taskData) => {
  const taskService = getTaskService();
  return await taskService.createTask(taskData);
});

export const updateTask = createAsyncThunk('tasks/updateTask', async ({ id, changes }) => {
  const taskService = getTaskService();
  const updatedTask = await taskService.updateTask(id, changes);
  return { id, changes: updatedTask };
});

export const deleteTask = createAsyncThunk('tasks/deleteTask', async (taskId) => {
  const taskService = getTaskService();
  await taskService.deleteTask(taskId);
  return taskId;
});

export const toggleTask = createAsyncThunk('tasks/toggleTask', async (taskId) => {
  const taskService = getTaskService();
  await taskService.toggleTask(taskId);
  return taskId;
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setFilter: (state, action) => {
      state.filter = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    clearCompleted: (state) => {
      const completedIds = tasksAdapter
        .getSelectors()
        .selectAll(state)
        .filter((task) => task.completed)
        .map((task) => task.id);
      tasksAdapter.removeMany(state, completedIds);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch tasks
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        tasksAdapter.setAll(state, action.payload);
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch task stats
      .addCase(fetchTaskStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTaskStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchTaskStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Add task
      .addCase(addTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addTask.fulfilled, (state, action) => {
        state.loading = false;
        tasksAdapter.addOne(state, action.payload);
      })
      .addCase(addTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Update task
      .addCase(updateTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false;
        tasksAdapter.updateOne(state, {
          id: action.payload.id,
          changes: action.payload.changes,
        });
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Delete task
      .addCase(deleteTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.loading = false;
        tasksAdapter.removeOne(state, action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Toggle task
      .addCase(toggleTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleTask.fulfilled, (state, action) => {
        state.loading = false;
        const task = state.entities[action.payload];
        if (task) {
          task.completed = !task.completed;
        }
      })
      .addCase(toggleTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { setFilter, setSortBy, clearCompleted } = tasksSlice.actions;

// Selectors
export const {
  selectAll: selectAllTasks,
  selectById: selectTaskById,
  selectIds: selectTaskIds,
  selectEntities: selectTaskEntities,
  selectTotal: selectTotalTasks,
} = tasksAdapter.getSelectors((state) => state.tasks);

export const selectFilteredTasks = (state) => {
  const tasks = selectAllTasks(state);
  const filter = state.tasks.filter;

  switch (filter) {
    case 'active':
      return tasks.filter((task) => !task.completed);
    case 'completed':
      return tasks.filter((task) => task.completed);
    default:
      return tasks;
  }
};

export const selectTasksLoading = (state) => state.tasks.loading;
export const selectTasksError = (state) => state.tasks.error;
export const selectTasksFilter = (state) => state.tasks.filter;
export const selectTasksSortBy = (state) => state.tasks.sortBy;
export const selectTaskStats = (state) => state.tasks.stats;
export const selectActiveTasksCount = (state) =>
  selectAllTasks(state).filter((task) => !task.completed).length;
export const selectCompletedTasksCount = (state) =>
  selectAllTasks(state).filter((task) => task.completed).length;

export default tasksSlice.reducer;