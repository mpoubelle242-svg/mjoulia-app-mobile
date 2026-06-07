import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';
import Button from '../components/Button';
import { useDashboard } from '../hooks/useDashboard';
import AnimatedView from '../components/AnimatedView';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedButton from '../components/AnimatedButton';

const DashboardScreen = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const {
    loading,
    error,
    stats,
    recentTasks,
    upcomingEvents,
    loadDashboard,
    refresh,
  } = useDashboard();

  // Charger les données au montage
  useEffect(() => {
    loadDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  // Si chargement initial
  if (loading && !refreshing && stats.length === 0) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <AnimatedView animationType="fade" duration={600}>
          <Text style={styles.loadingText}>Chargement du tableau de bord...</Text>
        </AnimatedView>
      </SafeAreaView>
    );
  }

  // Si erreur
  if (error && stats.length === 0) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Erreur de chargement</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
        <Button title="Réessayer" onPress={loadDashboard} />
      </SafeAreaView>
    );
  }

  const Widget = ({ title, children, action, index = 0 }) => (
    <AnimatedView
      animationType="slideBottom"
      duration={400}
      delay={index * 100}
    >
      <AnimatedCard elevation={2} style={styles.widget}>
        <View style={styles.widgetHeader}>
          <Text style={styles.widgetTitle}>{title}</Text>
          {action && (
            <AnimatedButton
              title="Voir tout"
              variant="ghost"
              size="small"
              onPress={action}
              animationType="scale"
            />
          )}
        </View>
        {children}
      </AnimatedCard>
    </AnimatedView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bonjour, Yoann</Text>
            <Text style={styles.subtitle}>Voici votre tableau de bord</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <AnimatedView
              key={index}
              animationType="scale"
              duration={400}
              delay={index * 100}
            >
              <AnimatedCard elevation={1} style={styles.statCard}>
                <AnimatedView animationType="fade" duration={600} delay={200 + index * 50}>
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                </AnimatedView>
                <AnimatedView animationType="slideBottom" duration={400} delay={300 + index * 50}>
                  <Text style={styles.statValue}>{stat.value}</Text>
                </AnimatedView>
                <AnimatedView animationType="fade" duration={400} delay={400 + index * 50}>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </AnimatedView>
              </AnimatedCard>
            </AnimatedView>
          ))}
        </View>

        {/* Quick Actions */}
        <AnimatedView animationType="slideBottom" duration={400} delay={200}>
          <View style={styles.quickActions}>
            <AnimatedButton
              title="➕ Nouvelle tâche"
              variant="outline"
              size="small"
              onPress={() => navigation.navigate('Tasks')}
              style={styles.quickActionButton}
              animationType="scale"
            />
            <AnimatedButton
              title="👥 Ajouter contact"
              variant="outline"
              size="small"
              onPress={() => navigation.navigate('Contacts')}
              style={styles.quickActionButton}
              animationType="scale"
            />
            <AnimatedButton
              title="📊 Rapport"
              variant="outline"
              size="small"
              onPress={() => {}}
              style={styles.quickActionButton}
              animationType="scale"
            />
          </View>
        </AnimatedView>

        {/* Recent Tasks Widget */}
        <Widget
          title="Tâches récentes"
          action={() => navigation.navigate('Tasks')}
          index={0}
        >
          {recentTasks.length > 0 ? (
            recentTasks.map((task) => (
              <TouchableOpacity key={task.id} style={styles.taskItem}>
                <View style={styles.taskInfo}>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                  <Text style={styles.taskProject}>{task.project}</Text>
                </View>
                <View style={styles.taskMeta}>
                  <Text style={styles.taskDue}>{task.due}</Text>
                  <TouchableOpacity style={styles.taskAction}>
                    <Text style={styles.taskActionText}>→</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>Aucune tâche récente</Text>
          )}
        </Widget>

        {/* Upcoming Events Widget */}
        <Widget title="Événements à venir" index={1}>
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((event) => (
              <View key={event.id} style={styles.eventItem}>
                <View style={[styles.eventDot, { backgroundColor: event.color }]} />
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventTime}>{event.time}</Text>
                </View>
                <TouchableOpacity style={styles.eventAction}>
                  <Text style={styles.eventActionText}>Rejoindre</Text>
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Aucun événement à venir</Text>
          )}
        </Widget>

        {/* Productivity Tip */}
        <AnimatedView animationType="fade" duration={600} delay={600}>
          <AnimatedCard elevation={1} style={styles.tipCard}>
            <AnimatedView animationType="scale" duration={400}>
              <Text style={styles.tipIcon}>💡</Text>
            </AnimatedView>
            <View style={styles.tipContent}>
              <AnimatedView animationType="slideBottom" duration={400} delay={100}>
                <Text style={styles.tipTitle}>Conseil productivité</Text>
              </AnimatedView>
              <AnimatedView animationType="fade" duration={400} delay={200}>
                <Text style={styles.tipText}>
                  Essayez la technique Pomodoro : 25 min de travail concentré suivies de 5 min de pause.
                </Text>
              </AnimatedView>
            </View>
          </AnimatedCard>
        </AnimatedView>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  loadingText: {
    ...typography.body,
    color: colors.textLight,
    marginTop: spacing.md,
  },
  errorText: {
    ...typography.heading3,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  errorSubtext: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textLight,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greeting: {
    ...typography.heading1,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileIcon: {
    fontSize: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    marginRight: '2%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  statValue: {
    ...typography.heading2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textLight,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  quickActionButton: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
  widget: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  widgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  widgetTitle: {
    ...typography.heading3,
    color: colors.text,
  },
  widgetAction: {
    ...typography.bodySmall,
    color: colors.primary,
  },
  taskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  taskProject: {
    ...typography.caption,
    color: colors.textLight,
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskDue: {
    ...typography.bodySmall,
    color: colors.textLight,
    marginRight: spacing.sm,
  },
  taskAction: {
    padding: spacing.xs,
  },
  taskActionText: {
    ...typography.body,
    color: colors.primary,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  eventDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  eventTime: {
    ...typography.caption,
    color: colors.textLight,
  },
  eventAction: {
    padding: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: 6,
  },
  eventActionText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: colors.info + '10',
    borderRadius: 12,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.info + '30',
  },
  tipIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    ...typography.body,
    color: colors.info,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  tipText: {
    ...typography.bodySmall,
    color: colors.text,
  },
});

export default DashboardScreen;