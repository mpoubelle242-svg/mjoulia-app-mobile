// Utilitaires d'animations réutilisables pour l'application
import React from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Animation de fondu (fade)
 */
export const fadeIn = (value, duration = 300, delay = 0) => {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
};

export const fadeOut = (value, duration = 300, delay = 0) => {
  return Animated.timing(value, {
    toValue: 0,
    duration,
    delay,
    easing: Easing.in(Easing.cubic),
    useNativeDriver: true,
  });
};

/**
 * Animation de glissement (slide)
 */
export const slideInFromBottom = (value, duration = 400, delay = 0) => {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
};

export const slideInFromTop = (value, duration = 400, delay = 0) => {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
};

export const slideInFromLeft = (value, duration = 400, delay = 0) => {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
};

export const slideInFromRight = (value, duration = 400, delay = 0) => {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
};

/**
 * Animation d'échelle (scale)
 */
export const scaleIn = (value, duration = 300, delay = 0) => {
  return Animated.timing(value, {
    toValue: 1,
    duration,
    delay,
    easing: Easing.out(Easing.back(1.5)),
    useNativeDriver: true,
  });
};

export const scaleOut = (value, duration = 300, delay = 0) => {
  return Animated.timing(value, {
    toValue: 0,
    duration,
    delay,
    easing: Easing.in(Easing.back(1.5)),
    useNativeDriver: true,
  });
};

/**
 * Animation de rebond (bounce)
 */
export const bounceIn = (value, duration = 600, delay = 0) => {
  return Animated.spring(value, {
    toValue: 1,
    tension: 10,
    friction: 3,
    delay,
    useNativeDriver: true,
  });
};

/**
 * Animation de rotation
 */
export const rotate = (value, duration = 1000, delay = 0) => {
  return Animated.loop(
    Animated.timing(value, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.linear,
      useNativeDriver: true,
    })
  );
};

/**
 * Séquence d'animations
 */
export const createSequence = (animations) => {
  return Animated.sequence(animations);
};

export const createParallel = (animations) => {
  return Animated.parallel(animations);
};

/**
 * Stagger - animations en décalé
 */
export const stagger = (animations, staggerTime = 100) => {
  const staggered = animations.map((anim, index) => {
    return Animated.delay(index * staggerTime, anim);
  });
  return Animated.sequence(staggered);
};

/**
 * Hook pour animation de fondu
 */
export const useFadeAnimation = (initialValue = 0) => {
  const fadeAnim = new Animated.Value(initialValue);

  const fadeIn = (duration = 300, delay = 0) => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const fadeOut = (duration = 300, delay = 0) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration,
      delay,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  return { fadeAnim, fadeIn, fadeOut };
};

/**
 * Hook pour animation d'échelle
 */
export const useScaleAnimation = (initialValue = 0) => {
  const scaleAnim = new Animated.Value(initialValue);

  const scaleIn = (duration = 300, delay = 0) => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.back(1.5)),
      useNativeDriver: true,
    }).start();
  };

  const scaleOut = (duration = 300, delay = 0) => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration,
      delay,
      easing: Easing.in(Easing.back(1.5)),
      useNativeDriver: true,
    }).start();
  };

  return { scaleAnim, scaleIn, scaleOut };
};

/**
 * Animation de chargement (pulse)
 */
export const createPulseAnimation = (value, min = 0.8, max = 1) => {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(value, {
        toValue: max,
        duration: 800,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(value, {
        toValue: min,
        duration: 800,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ])
  );
};

/**
 * Interpolation d'animations
 */
export const interpolateColor = (animValue, inputRange, outputRange) => {
  return animValue.interpolate({
    inputRange,
    outputRange,
  });
};

export const interpolateTransform = (animValue, inputRange, outputRange) => {
  return animValue.interpolate({
    inputRange,
    outputRange,
  });
};