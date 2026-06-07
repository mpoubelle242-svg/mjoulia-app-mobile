import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getTaskService, getContactService, getUserService } from '../services';

const initialState = {
  loading: false,
  error: null,
  stats: {
    tasks: {
      total: 0,
      completed: 0,
      active: 0,
      highPriority: 0,
    },
    contacts: {
      total: 0,
      byCategory: {},
      lastAdded: null,
    },
    user: {
      totalTasksCreated: 0,
      tasksCompletedThisWeek: 0,
      contactsAdded: 0,
      activeProjects: 0,
      productivityScore: 0,
    },
    overall: {
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      completionRate: 0,
      averageCompletionTime: '',
    },
  },
  charts: {
    productivity: {
      labels: [],
      datasets: [],
    },
    tasks: {
      labels: [],
      datasets: [],
    },
    projects: {
      labels: [],
      datasets: [],
    },
  },
  recentActivity: [],
  recentTasks: [],
  upcomingEvents: [],
};

export const fetchDashboardData = createAsyncThunk('dashboard/fetchData', async () => {
  // Récupérer les services actifs
  const taskService = getTaskService();
  const contactService = getContactService();
  const userService = getUserService();
  
  // Récupérer les données de tous les services en parallèle
  const [taskStats, contactStats, userData, dashboardStats, recentActivity] = await Promise.all([
    taskService.getTaskStats(),
    contactService.getContactStats(),
    userService.getCurrentUser(),
    userService.getDashboardStats({ period: 'week' }),
    userService.getRecentActivity(5),
  ]);

  // Récupérer les tâches récentes
  const recentTasks = await taskService.getAllTasks({ 
    sortBy: 'createdAt',
    limit: 5,
  });

  // Récupérer les données pour les graphiques
  const [productivityChart, tasksChart, projectsChart] = await Promise.all([
    userService.getChartData('productivity'),
    userService.getChartData('tasks'),
    userService.getChartData('projects'),
  ]);

  return {
    taskStats,
    contactStats,
    userData,
    dashboardStats,
    recentActivity,
    recentTasks,
    charts: {
      productivity: productivityChart,
      tasks: tasksChart,
      projects: projectsChart,
    },
  };
});

export const refreshDashboard = createAsyncThunk('dashboard/refresh', async () => {
  // Récupérer les services actifs
  const taskService = getTaskService();
  const contactService = getContactService();
  
  // Rafraîchissement rapide des statistiques seulement
  const [taskStats, contactStats] = await Promise.all([
    taskService.getTaskStats(),
    contactService.getContactStats(),
  ]);

  return { taskStats, contactStats };
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch dashboard data
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.loading = false;
        
        // Mettre à jour les statistiques
        state.stats = {
          tasks: action.payload.taskStats,
          contacts: action.payload.contactStats,
          user: action.payload.userData.stats,
          overall: action.payload.dashboardStats.overall,
        };

        // Mettre à jour les graphiques
        state.charts = action.payload.charts;

        // Mettre à jour l'activité récente
        state.recentActivity = action.payload.recentActivity;

        // Mettre à jour les tâches récentes
        state.recentTasks = action.payload.recentTasks;

        // Événements à venir (simulés pour l'instant)
        state.upcomingEvents = [
          { id: 1, title: 'Réunion équipe', time: '14:00', color: '#4F46E5' },
          { id: 2, title: 'Livraison sprint', time: '16:30', color: '#10B981' },
          { id: 3, title: 'Appel support', time: '11:00', color: '#F59E0B' },
        ];
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Refresh dashboard
      .addCase(refreshDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refreshDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.stats.tasks = action.payload.taskStats;
        state.stats.contacts = action.payload.contactStats;
      })
      .addCase(refreshDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearError, setLoading } = dashboardSlice.actions;

// Selectors
export const selectDashboardLoading = (state) => state.dashboard.loading;
export const selectDashboardError = (state) => state.dashboard.error;
export const selectDashboardStats = (state) => state.dashboard.stats;
export const selectDashboardCharts = (state) => state.dashboard.charts;
export const selectRecentActivity = (state) => state.dashboard.recentActivity;
export const selectRecentTasks = (state) => state.dashboard.recentTasks;
export const selectUpcomingEvents = (state) => state.dashboard.upcomingEvents;

// Selectors spécifiques pour le DashboardScreen
export const selectDashboardWidgets = (state) => {
  const { tasks, contacts, user, overall } = state.dashboard.stats;
  
  return {
    stats: [
      { 
        label: 'Tâches en cours', 
        value: tasks.active.toString(), 
        icon: '📋' 
      },
      { 
        label: 'Tâches terminées', 
        value: tasks.completed.toString(), 
        icon: '✅' 
      },
      { 
        label: 'Contacts', 
        value: contacts.total.toString(), 
        icon: '👥' 
      },
      { 
        label: 'Projets actifs', 
        value: user.activeProjects.toString(), 
        icon: '🚀' 
      },
    ],
    overallCompletion: overall.completionRate,
    productivityScore: user.productivityScore,
    recentTasks: state.dashboard.recentTasks,
    upcomingEvents: state.dashboard.upcomingEvents,
  };
};

export default dashboardSlice.reducer;