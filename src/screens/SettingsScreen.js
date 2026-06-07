import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Switch,
  Animated,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';
import Button from '../components/Button';
import AnimatedButton from '../components/AnimatedButton';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedView from '../components/AnimatedView';
import LoadingIndicator from '../components/LoadingIndicator';
import PulseLoader from '../components/PulseLoader';
import { useSettings } from '../hooks/useSettings';
import { useUser } from '../hooks/useUser';
import { useAuth } from '../hooks/useAuth';
import { useDarkModeAnimation } from '../hooks/useDarkModeAnimation';
import useMicroInteraction from '../hooks/useMicroInteraction';

const SettingsScreen = ({ navigation }) => {
  const {
    theme,
    isDarkMode,
    notifications,
    privacy,
    appearance,
    data,
    toggleDarkMode,
    updateNotifications,
    updatePrivacy,
    updateAppearance,
    updateData,
  } = useSettings();

  const { name, email, stats, subscription } = useUser();
  const { logout } = useAuth();

  const settingsGroups = [
    {
      title: 'Apparence',
      items: [
        {
          id: 'theme',
          label: 'Mode sombre',
          description: 'Activer le thème sombre pour réduire la fatigue oculaire',
          type: 'switch',
          value: isDarkMode,
          onValueChange: toggleDarkMode,
        },
        {
          id: 'font',
          label: 'Taille de police',
          description: 'Ajuster la taille du texte',
          type: 'action',
          value: appearance.fontSize === 'small' ? 'Petite' : appearance.fontSize === 'large' ? 'Grande' : 'Moyenne',
          onPress: () => {},
        },
        {
          id: 'reduceMotion',
          label: 'Réduire les animations',
          description: 'Désactiver les animations pour améliorer les performances',
          type: 'switch',
          value: appearance.reduceMotion,
          onValueChange: (value) => updateAppearance({ reduceMotion: value }),
        },
      ],
    },
    {
      title: 'Notifications',
      items: [
        {
          id: 'push',
          label: 'Notifications push',
          description: 'Recevoir des notifications sur votre appareil',
          type: 'switch',
          value: notifications.push,
          onValueChange: (value) => updateNotifications({ push: value }),
        },
        {
          id: 'sound',
          label: 'Sons',
          description: 'Jouer des sons pour les notifications',
          type: 'switch',
          value: notifications.sound,
          onValueChange: (value) => updateNotifications({ sound: value }),
        },
        {
          id: 'vibration',
          label: 'Vibration',
          description: 'Vibrer pour les notifications importantes',
          type: 'switch',
          value: notifications.vibration,
          onValueChange: (value) => updateNotifications({ vibration: value }),
        },
      ],
    },
    {
      title: 'Données et synchronisation',
      items: [
        {
          id: 'sync',
          label: 'Synchronisation mobile',
          description: 'Synchroniser les données en arrière-plan',
          type: 'action',
          value: data.syncFrequency === 'hourly' ? 'Horaire' : 
                 data.syncFrequency === 'daily' ? 'Quotidienne' : 
                 data.syncFrequency === 'weekly' ? 'Hebdomadaire' : 'Manuelle',
          onPress: () => {},
        },
        {
          id: 'backup',
          label: 'Sauvegarde automatique',
          description: 'Sauvegarder vos données quotidiennement',
          type: 'switch',
          value: data.autoBackup,
          onValueChange: (value) => updateData({ autoBackup: value }),
        },
        {
          id: 'analytics',
          label: 'Analytique d\'usage',
          description: 'Partager des données anonymes pour améliorer l\'app',
          type: 'switch',
          value: privacy.analytics,
          onValueChange: (value) => updatePrivacy({ analytics: value }),
        },
        {
          id: 'crash',
          label: 'Rapports de crash',
          description: 'Envoyer automatiquement les rapports d\'erreur',
          type: 'switch',
          value: privacy.crashReports,
          onValueChange: (value) => updatePrivacy({ crashReports: value }),
        },
      ],
    },
    {
      title: 'Compte',
      items: [
        {
          id: 'profile',
          label: 'Profil',
          description: 'Modifier vos informations personnelles',
          type: 'action',
          value: name,
          onPress: () => {},
        },
        {
          id: 'plan',
          label: 'Abonnement',
          description: 'Voir votre plan actuel',
          type: 'action',
          value: subscription.plan === 'pro' ? 'Pro' : 'Gratuit',
          onPress: () => {},
        },
        {
          id: 'stats',
          label: 'Statistiques',
          description: 'Voir vos statistiques d\'utilisation',
          type: 'action',
          value: `${stats.completedTasks} tâches terminées`,
          onPress: () => {},
        },
      ],
    },
    {
      title: 'Aide et support',
      items: [
        {
          id: 'help',
          label: 'Centre d\'aide',
          description: 'Consulter la documentation et les FAQ',
          type: 'action',
          value: '📚',
          onPress: () => {},
        },
        {
          id: 'contact',
          label: 'Nous contacter',
          description: 'Obtenir de l\'aide de notre équipe',
          type: 'action',
          value: '✉️',
          onPress: () => {},
        },
        {
          id: 'feedback',
          label: 'Donner votre avis',
          description: 'Partagez vos suggestions d\'amélioration',
          type: 'action',
          value: '💡',
          onPress: () => {},
        },
        {
          id: 'about',
          label: 'À propos',
          description: 'Version et informations légales',
          type: 'action',
          value: 'Version 1.0.0',
          onPress: () => {},
        },
      ],
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Onboarding' }],
      });
    } catch (error) {
      console.error('Logout failed:', error);
      // Fallback: navigation même si logout API échoue
      navigation.reset({
        index: 0,
        routes: [{ name: 'Onboarding' }],
      });
    }
  };

  // Animation pour le toggle du mode sombre
  const themeIconAnim = useRef(new Animated.Value(isDarkMode ? 1 : 0)).current;
  
  useEffect(() => {
    Animated.timing(themeIconAnim, {
      toValue: isDarkMode ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isDarkMode]);
  
  const themeIconRotate = themeIconAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <AnimatedView animationType="slideBottom" duration={400}>
          <View style={styles.header}>
            <Text style={styles.title}>Paramètres</Text>
            <TouchableOpacity 
              style={styles.themeToggle}
              onPress={toggleDarkMode}
              activeOpacity={0.7}
            >
              <Animated.View style={{ transform: [{ rotate: themeIconRotate }] }}>
                <Text style={styles.themeIcon}>{isDarkMode ? '☀️' : '🌙'}</Text>
              </Animated.View>
            </TouchableOpacity>
          </View>
        </AnimatedView>

        {/* User Profile */}
        <AnimatedView animationType="scale" duration={400} delay={100}>
          <AnimatedCard elevation={2} style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>Y</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{name}</Text>
            <Text style={styles.profileEmail}>{email}</Text>
            <Text style={styles.profilePlan}>
              {subscription.plan === 'pro' ? 'Plan Pro' : 'Plan Gratuit'} • {stats.activeContacts || 0} contacts
            </Text>
          </View>
            <TouchableOpacity 
              style={styles.editProfileButton}
              activeOpacity={0.7}
            >
              <Text style={styles.editProfileText}>✎</Text>
            </TouchableOpacity>
          </AnimatedCard>
        </AnimatedView>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <AnimatedView 
            key={groupIndex} 
            animationType="slideBottom" 
            duration={400}
            delay={200 + groupIndex * 50}
          >
            <View style={styles.settingsGroup}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.groupItems}>
              {group.items.map((item, itemIndex) => (
                <AnimatedView 
                  key={item.id}
                  animationType="fade" 
                  duration={300}
                  delay={itemIndex * 50}
                >
                  <TouchableOpacity
                    style={[
                      styles.settingItem,
                      itemIndex < group.items.length - 1 && styles.settingItemBorder,
                    ]}
                    activeOpacity={0.7}
                    onPress={item.type === 'action' ? item.onPress : undefined}
                  >
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>{item.label}</Text>
                    <Text style={styles.settingDescription}>{item.description}</Text>
                    </View>
                    
                    {item.type === 'switch' ? (
                      <Switch
                        value={item.value}
                        onValueChange={item.onValueChange}
                        trackColor={{ false: colors.border, true: colors.primary }}
                        thumbColor="#FFFFFF"
                      />
                    ) : (
                      <View style={styles.settingAction}>
                        <Text style={styles.settingValue}>{item.value}</Text>
                        <Text style={styles.settingArrow}>›</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </AnimatedView>
              ))}
              </View>
            </View>
          </AnimatedView>
        ))}

        {/* Danger Zone */}
        <AnimatedView animationType="fade" duration={400} delay={400}>
          <View style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>Zone dangereuse</Text>
          <View style={styles.dangerItems}>
              <AnimatedButton
                title="Supprimer le compte"
                variant="ghost"
                size="small"
                onPress={() => {}}
                style={styles.dangerButton}
                titleStyle={styles.dangerButtonText}
                animationType="scale"
              />
              <AnimatedButton
                title="Réinitialiser toutes les données"
                variant="ghost"
                size="small"
                onPress={() => {}}
                style={styles.dangerButton}
                titleStyle={styles.dangerButtonText}
                animationType="scale"
              />
            </View>
          </View>
        </AnimatedView>

        {/* Footer */}
        <AnimatedView animationType="fade" duration={600} delay={500}>
          <View style={styles.footer}>
          <Button
            title="Se déconnecter"
            variant="outline"
            onPress={handleLogout}
            style={styles.logoutButton}
          />
            <Text style={styles.version}>Mjoulia v1.0.0 • Build 2026.06</Text>
            <Text style={styles.copyright}>© 2026 Mjoulia Inc. Tous droits réservés.</Text>
          </View>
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
  title: {
    ...typography.heading1,
    color: colors.text,
  },
  themeToggle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  themeIcon: {
    fontSize: 20,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    ...typography.heading2,
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...typography.heading3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  profileEmail: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.xs,
  },
  profilePlan: {
    ...typography.caption,
    color: colors.textLight,
  },
  editProfileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editProfileText: {
    fontSize: 16,
    color: colors.primary,
  },
  settingsGroup: {
    marginBottom: spacing.lg,
  },
  groupTitle: {
    ...typography.heading3,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  groupItems: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingInfo: {
    flex: 1,
    paddingRight: spacing.md,
  },
  settingLabel: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  settingDescription: {
    ...typography.caption,
    color: colors.textLight,
  },
  settingAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    ...typography.body,
    color: colors.textLight,
    marginRight: spacing.xs,
  },
  settingArrow: {
    fontSize: 20,
    color: colors.textLight,
  },
  dangerZone: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  dangerTitle: {
    ...typography.heading3,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  dangerItems: {
    backgroundColor: colors.error + '10',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error + '30',
    overflow: 'hidden',
  },
  dangerButton: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.error + '30',
  },
  dangerButtonText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  logoutButton: {
    width: '100%',
    maxWidth: 200,
    marginBottom: spacing.md,
  },
  dangerButton: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.error + '30',
    backgroundColor: 'transparent',
  },
  dangerButtonText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
  },
  version: {
    ...typography.caption,
    color: colors.textLight,
    marginBottom: spacing.xs,
  },
  copyright: {
    ...typography.caption,
    color: colors.textLight,
  },
});

export default SettingsScreen;