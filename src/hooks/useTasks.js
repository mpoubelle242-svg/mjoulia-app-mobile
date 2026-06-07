import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTasks,
  addTask,
  updateTask,
  deleteTask,
  toggleTask,
  setFilter,
  setSortBy,
  clearCompleted,
  selectFilteredTasks,
  selectTasksLoading,
  selectTasksError,
  selectTasksFilter,
  selectTasksSortBy,
  selectActiveTasksCount,
  selectCompletedTasksCount,
  selectTaskById,
} from '../store/tasksSlice';

export const useTasks = () => {
  const dispatch = useDispatch();

  const tasks = useSelector(selectFilteredTasks);
  const loading = useSelector(selectTasksLoading);
  const error = useSelector(selectTasksError);
  const filter = useSelector(selectTasksFilter);
  const sortBy = useSelector(selectTasksSortBy);
  const activeCount = useSelector(selectActiveTasksCount);
  const completedCount = useSelector(selectCompletedTasksCount);

  const loadTasks = () => dispatch(fetchTasks());
  const createTask = (taskData) => dispatch(addTask(taskData));
  const editTask = (id, changes) => dispatch(updateTask({ id, changes }));
  const removeTask = (id) => dispatch(deleteTask(id));
  const toggleTaskCompletion = (id) => dispatch(toggleTask(id));
  const changeFilter = (newFilter) => dispatch(setFilter(newFilter));
  const changeSortBy = (newSortBy) => dispatch(setSortBy(newSortBy));
  const clearCompletedTasks = () => dispatch(clearCompleted());

  const getTaskById = (id) => useSelector((state) => selectTaskById(state, id));

  return {
    tasks,
    loading,
    error,
    filter,
    sortBy,
    activeCount,
    completedCount,
    loadTasks,
    createTask,
    editTask,
    removeTask,
    toggleTaskCompletion,
    changeFilter,
    changeSortBy,
    clearCompletedTasks,
    getTaskById,
  };
};