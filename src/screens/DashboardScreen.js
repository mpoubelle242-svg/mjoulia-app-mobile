import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';
import Button from '../components/Button';

const DashboardScreen = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const stats = [
    { label: 'Tâches en cours', value: '12', icon: '📋' },
    { label: 'Tâches terminées', value: '45', icon: '✅' },
    { label: 'Contacts', value: '23', icon: '👥' },
    { label: 'Projets actifs', value: '3', icon: '🚀' },
  ];

  const recentTasks = [
    { id: 1, title: 'Finaliser le design system', project: 'Mjoulia', due: 'Aujourd\'hui' },
    { id: 2, title: 'Réviser les wireframes', project: 'Mjoulia', due: 'Demain' },
    { id: 3, title: 'Appel client XYZ', project: 'Projet Alpha', due: '10 juin' },
    { id: 4, title: 'Préparer présentation', project: 'Projet Beta', due: '12 juin' },
  ];

  const upcomingEvents = [
    { id: 1, title: 'Réunion équipe', time: '14:00', color: colors.primary },
    { id: 2, title: 'Livraison sprint', time: '16:30', color: colors.success },
    { id: 3, title: 'Appel support', time: '11:00', color: colors.info },
  ];

  const Widget = ({ title, children, action }) => (
    <View style={styles.widget}>
      <View style={styles.widgetHeader}>
        <Text style={styles.widgetTitle}>{title}</Text>
        {action && (
          <TouchableOpacity onPress={action}>
            <Text style={styles.widgetAction}>Voir tout</Text>
          </TouchableOpacity>
        )}
      </View>
      {children}
    </View>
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
            <View key={index} style={styles.statCard}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Button
            title="➕ Nouvelle tâche"
            variant="outline"
            size="small"
            onPress={() => navigation.navigate('Tasks')}
            style={styles.quickActionButton}
          />
          <Button
            title="👥 Ajouter contact"
            variant="outline"
            size="small"
            onPress={() => navigation.navigate('Contacts')}
            style={styles.quickActionButton}
          />
          <Button
            title="📊 Rapport"
            variant="outline"
            size="small"
            onPress={() => {}}
            style={styles.quickActionButton}
          />
        </View>

        {/* Recent Tasks Widget */}
        <Widget
          title="Tâches récentes"
          action={() => navigation.navigate('Tasks')}
        >
          {recentTasks.map((task) => (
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
          ))}
        </Widget>

        {/* Upcoming Events Widget */}
        <Widget title="Événements à venir">
          {upcomingEvents.map((event) => (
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
          ))}
        </Widget>

        {/* Productivity Tip */}
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Conseil productivité</Text>
            <Text style={styles.tipText}>
              Essayez la technique Pomodoro : 25 min de travail concentré suivies de 5 min de pause.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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