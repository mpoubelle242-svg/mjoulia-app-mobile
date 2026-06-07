// Hook pour gérer l'animation du changement de mode sombre/clair
import { useEffect, useRef } from 'react';
import { Animated, ColorValue } from 'react-native';
import { useSettings } from './useSettings';

export const useDarkModeAnimation = () => {
  const { isDarkMode } = useSettings();
  const themeAnim = useRef(new Animated.Value(isDarkMode ? 1 : 0)).current;

  useEffect(() => {
    // Animer la transition entre les modes
    Animated.timing(themeAnim, {
      toValue: isDarkMode ? 1 : 0,
      duration: 500,
      easing: (t) => t,
      useNativeDriver: false, // Les couleurs ne peuvent pas être animées avec useNativeDriver
    }).start();
  }, [isDarkMode]);

  /**
   * Interpole une couleur entre les modes clair et sombre
   */
  const interpolateColor = (lightColor, darkColor) => {
    return themeAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [lightColor, darkColor],
    });
  };

  /**
   * Interpole une valeur numérique entre les modes
   */
  const interpolateValue = (lightValue, darkValue) => {
    return themeAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [lightValue, darkValue],
    });
  };

  /**
   * Retourne un objet de styles animés pour les couleurs du thème
   */
  const animatedColors = {
    background: interpolateColor('#FFFFFF', '#0F0F23'),
    surface: interpolateColor('#F8F9FA', '#1E1E3A'),
    text: interpolateColor('#2D3436', '#FFFFFF'),
    textLight: interpolateColor('#636E72', '#B2B2D1'),
    border: interpolateColor('#DFE6E9', '#2D2D5A'),
    primary: interpolateColor('#6C63FF', '#6C63FF'), // Même couleur dans les deux modes
    secondary: interpolateColor('#FF6584', '#FF6584'),
  };

  return {
    themeAnim,
    interpolateColor,
    interpolateValue,
    animatedColors,
    isDarkMode,
    isAnimating: themeAnim.__getValue() !== (isDarkMode ? 1 : 0),
  };
};