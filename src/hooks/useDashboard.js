import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDashboardData,
  refreshDashboard,
  selectDashboardLoading,
  selectDashboardError,
  selectDashboardWidgets,
  selectRecentActivity,
  selectRecentTasks,
  selectUpcomingEvents,
} from '../store/dashboardSlice';

export const useDashboard = () => {
  const dispatch = useDispatch();

  const loading = useSelector(selectDashboardLoading);
  const error = useSelector(selectDashboardError);
  const widgets = useSelector(selectDashboardWidgets);
  const recentActivity = useSelector(selectRecentActivity);
  const recentTasks = useSelector(selectRecentTasks);
  const upcomingEvents = useSelector(selectUpcomingEvents);

  const loadDashboard = () => dispatch(fetchDashboardData());
  const refresh = () => dispatch(refreshDashboard());

  // Formater les données pour l'écran Dashboard
  const formattedStats = widgets.stats || [];
  const formattedRecentTasks = recentTasks.map(task => ({
    id: task.id,
    title: task.title,
    project: task.project,
    due: new Date(task.dueDate).toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short',
      ...(new Date(task.dueDate).getFullYear() !== new Date().getFullYear() && { year: 'numeric' })
    }),
  }));
  
  const formattedUpcomingEvents = upcomingEvents.map(event => ({
    id: event.id,
    title: event.title,
    time: event.time,
    color: event.color,
  }));

  return {
    loading,
    error,
    stats: formattedStats,
    recentTasks: formattedRecentTasks,
    upcomingEvents: formattedUpcomingEvents,
    productivityScore: widgets.productivityScore,
    overallCompletion: widgets.overallCompletion,
    loadDashboard,
    refresh,
  };
};