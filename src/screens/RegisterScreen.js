import React from 'react';
import LoginScreen from './LoginScreen';

/**
 * Écran d'inscription - réutilise LoginScreen avec le mode inscription activé
 */
const RegisterScreen = ({ navigation }) => {
  return <LoginScreen navigation={navigation} initialMode="register" />;
};

export default RegisterScreen;