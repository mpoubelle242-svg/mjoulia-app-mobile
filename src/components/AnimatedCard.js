// Carte avec animations d'entrée et d'interaction
import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Animated,
  StyleSheet,
  View,
} from 'react-native';
import { colors, spacing } from '../../design-system';

const AnimatedCard = ({
  children,
  onPress,
  style,
  animationType = 'scale',
  elevation = 2,
  ...props
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (!onPress) return;

    Animated.spring(scaleAnim, {
      toValue: 0.98,
      tension: 100,
      friction: 3,
      useNativeDriver: true,
    }).start();

    Animated.spring(translateYAnim, {
      toValue: -2,
      tension: 100,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (!onPress) return;

    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 100,
      friction: 3,
      useNativeDriver: true,
    }).start();

    Animated.spring(translateYAnim, {
      toValue: 0,
      tension: 100,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const getElevationStyle = () => {
    switch (elevation) {
      case 0:
        return { shadowOpacity: 0, elevation: 0 };
      case 1:
        return {
          shadowColor: colors.border,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 2,
          elevation: 2,
        };
      case 2:
        return {
          shadowColor: colors.border,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 4,
        };
      case 3:
        return {
          shadowColor: colors.border,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        };
      default:
        return {
          shadowColor: colors.border,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 4,
        };
    }
  };

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
      style={[styles.container, style]}
      {...props}
    >
      <Animated.View
        style={[
          styles.card,
          getElevationStyle(),
          {
            transform: [
              { scale: scaleAnim },
              { translateY: translateYAnim },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
});

export default AnimatedCard;