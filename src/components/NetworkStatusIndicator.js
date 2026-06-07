/**
 * Indicateur visuel de l'état de la connexion réseau
 * Affiche un badge avec l'état de la connectivité et de la file d'attente
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import useNetwork from '../hooks/useNetwork';
import offlineQueueService from '../services/offlineQueueService';
import { useSettings } from '../hooks/useSettings';

const NetworkStatusIndicator = ({ style, onPress }) => {
  const { isOnline, connectionType, isSlowNetwork } = useNetwork();
  const [queueStatus, setQueueStatus] = React.useState({ pending: 0, isProcessing: false });
  const [pulseAnim] = React.useState(new Animated.Value(1));
  const { isDarkMode } = useSettings();

  // S'abonner aux mises à jour de la file d'attente
  React.useEffect(() => {
    const unsubscribe = offlineQueueService.subscribe(status => {
      setQueueStatus({
        pending: status.pending,
        isProcessing: status.isProcessing,
      });
    });

    // Récupérer l'état initial
    const initialStatus = offlineQueueService.getQueueStatus();
    setQueueStatus({
      pending: initialStatus.pending,
      isProcessing: initialStatus.isProcessing,
    });

    return unsubscribe;
  }, []);

  // Animation de pulsation pour la file d'attente en traitement
  React.useEffect(() => {
    if (queueStatus.isProcessing && queueStatus.pending > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.7,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      Animated.timing(pulseAnim).stop();
    }
  }, [queueStatus.isProcessing, queueStatus.pending, pulseAnim]);

  // Déterminer l'icône et la couleur en fonction de l'état
  const getStatusConfig = () => {
    if (!isOnline) {
      return {
        icon: 'cloud-off',
        color: '#f44336', // Rouge
        label: 'Hors ligne',
        backgroundColor: isDarkMode ? '#b71c1c' : '#ffebee',
      };
    }

    if (queueStatus.pending > 0) {
      if (queueStatus.isProcessing) {
        return {
          icon: 'sync',
          color: '#ff9800', // Orange
          label: `Synchronisation (${queueStatus.pending})`,
          backgroundColor: isDarkMode ? '#e65100' : '#fff3e0',
        };
      } else {
        return {
          icon: 'cloud-upload',
          color: '#2196f3', // Bleu
          label: `En attente (${queueStatus.pending})`,
          backgroundColor: isDarkMode ? '#0d47a1' : '#e3f2fd',
        };
      }
    }

    if (isSlowNetwork()) {
      return {
        icon: 'signal-cellular-2-bar',
        color: '#ff9800', // Orange
        label: 'Réseau lent',
        backgroundColor: isDarkMode ? '#e65100' : '#fff3e0',
      };
    }

    switch (connectionType) {
      case 'wifi':
        return {
          icon: 'wifi',
          color: '#4caf50', // Vert
          label: 'Wi-Fi',
          backgroundColor: isDarkMode ? '#1b5e20' : '#e8f5e9',
        };
      case 'cellular':
        return {
          icon: 'signal-cellular-4-bar',
          color: '#2196f3', // Bleu
          label: 'Données mobiles',
          backgroundColor: isDarkMode ? '#0d47a1' : '#e3f2fd',
        };
      default:
        return {
          icon: 'cloud',
          color: '#9e9e9e', // Gris
          label: 'En ligne',
          backgroundColor: isDarkMode ? '#424242' : '#f5f5f5',
        };
    }
  };

  const config = getStatusConfig();
  const hasPendingOperations = queueStatus.pending > 0;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else if (hasPendingOperations && !queueStatus.isProcessing) {
      // Déclencher une synchronisation manuelle
      offlineQueueService.forceSync();
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: config.backgroundColor }, style]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <Animated.View style={{ opacity: pulseAnim }}>
        <Icon name={config.icon} size={16} color={config.color} />
      </Animated.View>
      
      <Text style={[styles.label, { color: config.color }]} numberOfLines={1}>
        {config.label}
      </Text>

      {hasPendingOperations && !queueStatus.isProcessing && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{queueStatus.pending}</Text>
        </View>
      )}

      {queueStatus.isProcessing && (
        <View style={styles.spinnerContainer}>
          <Animated.View
            style={[
              styles.spinner,
              {
                transform: [{ rotate: pulseAnim.interpolate({
                  inputRange: [0.7, 1],
                  outputRange: ['0deg', '360deg']
                }) }]
              }
            ]}
          >
            <Icon name="sync" size={12} color={config.color} />
          </Animated.View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginHorizontal: 8,
    maxWidth: 200,
    minHeight: 32,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 6,
    flex: 1,
  },
  badge: {
    backgroundColor: '#f44336',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  spinnerContainer: {
    marginLeft: 6,
  },
  spinner: {
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default NetworkStatusIndicator;