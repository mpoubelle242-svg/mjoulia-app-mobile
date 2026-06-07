// Transitions d'écran personnalisées pour React Navigation
import { Animated, Easing } from 'react-native';
import { TransitionSpec } from '@react-navigation/stack';

/**
 * Transition de fondu
 */
export const fadeTransition = {
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 300,
        easing: Easing.out(Easing.cubic),
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 300,
        easing: Easing.in(Easing.cubic),
      },
    },
  },
  cardStyleInterpolator: ({ current }) => ({
    cardStyle: {
      opacity: current.progress,
    },
  }),
};

/**
 * Transition de glissement depuis le bas
 */
export const slideFromBottomTransition = {
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 400,
        easing: Easing.in(Easing.cubic),
      },
    },
  },
  cardStyleInterpolator: ({ current, layouts }) => ({
    cardStyle: {
      transform: [
        {
          translateY: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.height, 0],
          }),
        },
      ],
    },
  }),
};

/**
 * Transition de glissement depuis la droite (navigation standard)
 */
export const slideFromRightTransition = {
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 400,
        easing: Easing.in(Easing.cubic),
      },
    },
  },
  cardStyleInterpolator: ({ current, layouts }) => ({
    cardStyle: {
      transform: [
        {
          translateX: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.width, 0],
          }),
        },
      ],
    },
  }),
};

/**
 * Transition d'échelle (zoom)
 */
export const scaleTransition = {
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 350,
        easing: Easing.out(Easing.back(1.5)),
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 350,
        easing: Easing.in(Easing.back(1.5)),
      },
    },
  },
  cardStyleInterpolator: ({ current }) => ({
    cardStyle: {
      transform: [
        {
          scale: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.9, 1],
          }),
        },
      ],
      opacity: current.progress,
    },
  }),
};

/**
 * Transition de glissement avec fondu
 */
export const slideFadeTransition = {
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 400,
        easing: Easing.in(Easing.cubic),
      },
    },
  },
  cardStyleInterpolator: ({ current, layouts }) => ({
    cardStyle: {
      opacity: current.progress,
      transform: [
        {
          translateX: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.width * 0.3, 0],
          }),
        },
      ],
    },
  }),
};

/**
 * Transition de cube (effet 3D)
 */
export const cubeTransition = {
  transitionSpec: {
    open: {
      animation: 'timing',
      config: {
        duration: 500,
        easing: Easing.out(Easing.cubic),
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 500,
        easing: Easing.in(Easing.cubic),
      },
    },
  },
  cardStyleInterpolator: ({ current, layouts }) => ({
    cardStyle: {
      transform: [
        {
          perspective: 1000,
        },
        {
          rotateY: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: ['-90deg', '0deg'],
          }),
        },
        {
          translateX: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.width / 2, 0],
          }),
        },
      ],
    },
  }),
};

/**
 * Transition pour les modales (glissement du bas avec fondu)
 */
export const modalTransition = {
  transitionSpec: {
    open: {
      animation: 'spring',
      config: {
        stiffness: 500,
        damping: 30,
        mass: 1,
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 300,
        easing: Easing.in(Easing.cubic),
      },
    },
  },
  cardStyleInterpolator: ({ current, layouts }) => ({
    cardStyle: {
      transform: [
        {
          translateY: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.height, 0],
          }),
        },
      ],
      opacity: current.progress,
    },
  }),
};

/**
 * Applique une transition personnalisée à un écran
 */
export const withTransition = (screenOptions, transition) => {
  return {
    ...screenOptions,
    ...transition,
  };
};

export default {
  fade: fadeTransition,
  slideBottom: slideFromBottomTransition,
  slideRight: slideFromRightTransition,
  scale: scaleTransition,
  slideFade: slideFadeTransition,
  cube: cubeTransition,
  modal: modalTransition,
};