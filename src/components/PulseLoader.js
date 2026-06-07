// Indicateur de chargement avec animation de pulsation
import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { colors } from '../../design-system';

const PulseLoader = ({
  size = 'medium',
  color = colors.primary,
  pulseCount = 3,
  style,
}) => {
  const pulseAnims = useRef([]);

  // Initialiser les animations
  useEffect(() => {
    pulseAnims.current = Array(pulseCount).fill().map(() => new Animated.Value(0.3));
    
    const animations = pulseAnims.current.map((anim, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 200),
          Animated.timing(anim, {
            toValue: 1,
            duration: 600,
            easing: (t) => t,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.3,
            duration: 600,
            easing: (t) => t,
            useNativeDriver: true,
          }),
        ])
      )
    );

    animations.forEach(anim => anim.start());

    return () => {
      animations.forEach(anim => anim.stop());
    };
  }, []);

  const getSizeValue = () => {
    switch (size) {
      case 'small':
        return 8;
      case 'medium':
        return 12;
      case 'large':
        return 16;
      default:
        return 12;
    }
  };

  const sizeValue = getSizeValue();

  return (
    <View style={[styles.container, style]}>
      {pulseAnims.current.map((anim, index) => (
        <Animated.View
          key={index}
          style={[
            styles.pulseDot,
            {
              width: sizeValue,
              height: sizeValue,
              backgroundColor: color,
              opacity: anim,
              transform: [{ scale: anim }],
              marginHorizontal: sizeValue / 3,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseDot: {
    borderRadius: 999,
  },
});

export default PulseLoader;