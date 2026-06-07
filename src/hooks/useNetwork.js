/**
 * Hook pour la détection de connectivité réseau
 * Utilise NetInfo pour surveiller l'état de la connexion
 */

import { useEffect, useState, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { Platform } from 'react-native';

const useNetwork = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [connectionType, setConnectionType] = useState('unknown');
  const [isInternetReachable, setIsInternetReachable] = useState(true);
  const [networkState, setNetworkState] = useState({
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
    details: null,
  });

  // Vérifier la connectivité initiale
  const checkConnectivity = useCallback(async () => {
    try {
      const state = await NetInfo.fetch();
      return {
        isConnected: state.isConnected,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        details: state.details,
      };
    } catch (error) {
      console.error('Error checking connectivity:', error);
      return {
        isConnected: false,
        isInternetReachable: false,
        type: 'unknown',
        details: null,
      };
    }
  }, []);

  // Configurer l'écoute des changements de connectivité
  useEffect(() => {
    // Vérifier l'état initial
    checkConnectivity().then(state => {
      setIsConnected(state.isConnected);
      setIsInternetReachable(state.isInternetReachable);
      setConnectionType(state.type);
      setNetworkState(state);
    });

    // Écouter les changements de connectivité
    const unsubscribe = NetInfo.addEventListener(state => {
      const newState = {
        isConnected: state.isConnected,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        details: state.details,
      };

      setIsConnected(state.isConnected);
      setIsInternetReachable(state.isInternetReachable);
      setConnectionType(state.type);
      setNetworkState(newState);

      // Log pour le débogage
      console.log('Network state changed:', newState);

      // Déclencher des actions en fonction de l'état
      if (state.isConnected && state.isInternetReachable) {
        console.log('Network is now online, triggering sync...');
        // Déclencher la synchronisation ici si nécessaire
      } else {
        console.log('Network is offline or unreachable');
      }
    });

    return () => {
      unsubscribe();
    };
  }, [checkConnectivity]);

  // Fonction pour vérifier manuellement la connectivité
  const manualCheck = async () => {
    const state = await checkConnectivity();
    setIsConnected(state.isConnected);
    setIsInternetReachable(state.isInternetReachable);
    setConnectionType(state.type);
    setNetworkState(state);
    return state;
  };

  // Vérifier si le réseau est lent (ex: 2G, 3G)
  const isSlowNetwork = useCallback(() => {
    return connectionType === 'cellular' && 
           networkState.details?.cellularGeneration &&
           ['2g', '3g'].includes(networkState.details.cellularGeneration.toLowerCase());
  }, [connectionType, networkState]);

  // Vérifier si on est en Wi-Fi
  const isWifi = useCallback(() => {
    return connectionType === 'wifi';
  }, [connectionType]);

  // Vérifier si on est en données mobiles
  const isCellular = useCallback(() => {
    return connectionType === 'cellular';
  }, [connectionType]);

  // Vérifier si complètement hors ligne
  const isOffline = useCallback(() => {
    return !isConnected || !isInternetReachable;
  }, [isConnected, isInternetReachable]);

  return {
    // États
    isConnected,
    isInternetReachable,
    connectionType,
    networkState,
    
    // Fonctions de vérification
    isOffline,
    isWifi,
    isCellular,
    isSlowNetwork,
    
    // Actions
    manualCheck,
    
    // Propriétés dérivées
    isOnline: isConnected && isInternetReachable,
    networkQuality: isSlowNetwork() ? 'slow' : isWifi() ? 'fast' : isCellular() ? 'moderate' : 'unknown',
  };
};

export default useNetwork;