// Composant de vue animée réutilisable
import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { fadeIn, scaleIn, slideInFromBottom } from '../utils/animations';

const AnimatedView = ({
  children,
  style,
  animationType = 'fade',
  duration = 300,
  delay = 0,
  onAnimationEnd,
  ...props
}) => {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation;

    switch (animationType) {
      case 'fade':
        animation = fadeIn(animValue, duration, delay);
        break;
      case 'scale':
        animation = scaleIn(animValue, duration, delay);
        break;
      case 'slideBottom':
        animation = slideInFromBottom(animValue, duration, delay);
        break;
      default:
        animation = fadeIn(animValue, duration, delay);
    }

    animation.start(() => {
      if (onAnimationEnd) {
        onAnimationEnd();
      }
    });

    return () => {
      animation.stop();
    };
  }, [animationType, duration, delay]);

  const getAnimatedStyle = () => {
    switch (animationType) {
      case 'fade':
        return { opacity: animValue };
      case 'scale':
        return {
          opacity: animValue,
          transform: [{ scale: animValue }],
        };
      case 'slideBottom':
        return {
          opacity: animValue,
          transform: [{ translateY: animValue.interpolate({
            inputRange: [0, 1],
            outputRange: [30, 0],
          }) }],
        };
      default:
        return { opacity: animValue };
    }
  };

  return (
    <Animated.View style={[getAnimatedStyle(), style]} {...props}>
      {children}
    </Animated.View>
  );
};

export default AnimatedView;