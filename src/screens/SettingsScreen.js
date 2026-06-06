import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';
import Button from '../components/Button';

const SettingsScreen = ({ navigation }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [syncOnMobile, setSyncOnMobile] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);

  const settingsGroups = [
    {
      title: 'Apparence',
      items: [
        {
          id: 'theme',
          label: 'Mode sombre',
          description: 'Activer le thème sombre pour réduire la fatigue oculaire',
          type: 'switch',
          value: darkMode,
          onValueChange: setDarkMode,
        },
        {
          id: 'accent',
          label: 'Couleur d\'accentuation',
          description: 'Couleur principale de l\'interface',
          type: 'action',
          value: 'Violet',
          onPress: () => {},
        },
        {
          id: 'font',
          label: 'Taille de police',
          description: 'Ajuster la taille du texte',
          type: 'action',
          value: 'Moyenne',
          onPress: () => {},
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
          value: notifications,
          onValueChange: setNotifications,
        },
        {
          id: 'email',
          label: 'Notifications par email',
          description: 'Recevoir des résumés hebdomadaires par email',
          type: 'switch',
          value: emailNotifications,
          onValueChange: setEmailNotifications,
        },
        {
          id: 'sounds',
          label: 'Sons',
          description: 'Jouer des sons pour les notifications',
          type: 'switch',
          value: false,
          onValueChange: () => {},
        },
        {
          id: 'vibration',
          label: 'Vibration',
          description: 'Vibrer pour les notifications importantes',
          type: 'switch',
          value: true,
          onValueChange: () => {},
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
          type: 'switch',
          value: syncOnMobile,
          onValueChange: setSyncOnMobile,
        },
        {
          id: 'backup',
          label: 'Sauvegarde automatique',
          description: 'Sauvegarder vos données quotidiennement',
          type: 'switch',
          value: autoBackup,
          onValueChange: setAutoBackup,
        },
        {
          id: 'export',
          label: 'Exporter les données',
          description: 'Télécharger vos données au format CSV',
          type: 'action',
          value: 'Exporter maintenant',
          onPress: () => {},
        },
        {
          id: 'clear',
          label: 'Effacer le cache',
          description: 'Libérer de l\'espace de stockage',
          type: 'action',
          value: '0,5 Go utilisé',
          onPress: () => {},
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
          value: 'Yoann',
          onPress: () => {},
        },
        {
          id: 'security',
          label: 'Sécurité',
          description: 'Changer le mot de passe et la 2FA',
          type: 'action',
          value: '••••••',
          onPress: () => {},
        },
        {
          id: 'billing',
          label: 'Facturation',
          description: 'Voir vos abonnements et factures',
          type: 'action',
          value: 'Version gratuite',
          onPress: () => {},
        },
        {
          id: 'team',
          label: 'Équipe',
          description: 'Gérer les membres de votre équipe',
          type: 'action',
          value: '3 membres',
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

  const handleLogout = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Onboarding' }],
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Paramètres</Text>
          <TouchableOpacity 
            style={styles.themeToggle}
            onPress={() => setDarkMode(!darkMode)}
          >
            <Text style={styles.themeIcon}>{darkMode ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </View>

        {/* User Profile */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>Y</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Yoann</Text>
            <Text style={styles.profileEmail}>yoann@mjoulia.com</Text>
            <Text style={styles.profilePlan}>Plan Gratuit • 3 projets actifs</Text>
          </View>
          <TouchableOpacity style={styles.editProfileButton}>
            <Text style={styles.editProfileText}>✎</Text>
          </TouchableOpacity>
        </View>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <View key={groupIndex} style={styles.settingsGroup}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.groupItems}>
              {group.items.map((item, itemIndex) => (
                <View 
                  key={item.id}
                  style={[
                    styles.settingItem,
                    itemIndex < group.items.length - 1 && styles.settingItemBorder,
                  ]}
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
                    <TouchableOpacity 
                      style={styles.settingAction}
                      onPress={item.onPress}
                    >
                      <Text style={styles.settingValue}>{item.value}</Text>
                      <Text style={styles.settingArrow}>›</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>Zone dangereuse</Text>
          <View style={styles.dangerItems}>
            <TouchableOpacity style={styles.dangerButton}>
              <Text style={styles.dangerButtonText}>Supprimer le compte</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dangerButton}>
              <Text style={styles.dangerButtonText}>Réinitialiser toutes les données</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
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