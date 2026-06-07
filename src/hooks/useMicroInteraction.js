// Hook pour micro-interactions tactiles cohérentes
import { useRef } from 'react';
import { Animated } from 'react-native';

const useMicroInteraction = (options = {}) => {
  const {
    scale = 0.95,
    opacity = 0.8,
    translateY = -2,
    duration = 100,
    useNativeDriver = true,
  } = options;

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: scale,
        tension: 100,
        friction: 5,
        useNativeDriver,
      }),
      Animated.timing(opacityAnim, {
        toValue: opacity,
        duration,
        useNativeDriver,
      }),
      Animated.spring(translateYAnim, {
        toValue: translateY,
        tension: 100,
        friction: 5,
        useNativeDriver,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 5,
        useNativeDriver,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration,
        useNativeDriver,
      }),
      Animated.spring(translateYAnim, {
        toValue: 0,
        tension: 100,
        friction: 5,
        useNativeDriver,
      }),
    ]).start();
  };

  const getAnimationStyles = () => ({
    transform: [
      { scale: scaleAnim },
      { translateY: translateYAnim },
    ],
    opacity: opacityAnim,
  });

  return {
    handlePressIn,
    handlePressOut,
    getAnimationStyles,
    scaleAnim,
    opacityAnim,
    translateYAnim,
  };
};

export default useMicroInteraction;