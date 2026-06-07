import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectAuthLoading } from '../store/authSlice';

/**
 * Composant pour protéger les écrans nécessitant une authentification
 * Redirige vers l'écran de connexion si l'utilisateur n'est pas connecté
 */
const ProtectedRoute = ({ children, fallback: FallbackComponent }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loading = useSelector(selectAuthLoading);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return FallbackComponent ? <FallbackComponent /> : null;
  }

  return children;
};

export default ProtectedRoute;