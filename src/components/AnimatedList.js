// Composant de liste avec animations d'entrée et micro-interactions
import React, { useRef } from 'react';
import {
  FlatList,
  Animated,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import { colors, spacing } from '../../design-system';

const AnimatedList = ({
  data,
  renderItem,
  keyExtractor,
  style,
  contentContainerStyle,
  animationType = 'slideBottom',
  staggerDelay = 50,
  enableMicroInteractions = true,
  onItemPress,
  ...props
}) => {
  const animatedValues = useRef([]);

  // Initialiser les valeurs d'animation
  React.useEffect(() => {
    animatedValues.current = data.map((_, index) => new Animated.Value(0));
    
    const animations = animatedValues.current.map((value, index) => 
      Animated.timing(value, {
        toValue: 1,
        duration: 400,
        delay: index * staggerDelay,
        easing: (t) => t,
        useNativeDriver: true,
      })
    );

    Animated.stagger(staggerDelay, animations).start();
  }, [data]);

  const getItemAnimationStyle = (index) => {
    const animValue = animatedValues.current[index] || new Animated.Value(0);

    switch (animationType) {
      case 'slideBottom':
        return {
          transform: [
            {
              translateY: animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            },
            {
              scale: animValue,
            },
          ],
          opacity: animValue,
        };
      case 'slideRight':
        return {
          transform: [
            {
              translateX: animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            },
            {
              scale: animValue,
            },
          ],
          opacity: animValue,
        };
      case 'fade':
        return {
          opacity: animValue,
          transform: [{ scale: animValue }],
        };
      case 'scale':
        return {
          transform: [{ scale: animValue }],
          opacity: animValue,
        };
      default:
        return {
          transform: [
            {
              translateY: animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            },
            {
              scale: animValue,
            },
          ],
          opacity: animValue,
        };
    }
  };

  const renderAnimatedItem = ({ item, index }) => {
    const animationStyle = getItemAnimationStyle(index);
    
    const itemContent = (
      <Animated.View style={[animationStyle, styles.itemWrapper]}>
        {renderItem({ item, index })}
      </Animated.View>
    );

    if (onItemPress && enableMicroInteractions) {
      return (
        <TouchableOpacity
          onPress={() => onItemPress(item)}
          activeOpacity={0.7}
          style={styles.touchableItem}
        >
          {itemContent}
        </TouchableOpacity>
      );
    }

    return itemContent;
  };

  return (
    <FlatList
      data={data}
      renderItem={renderAnimatedItem}
      keyExtractor={keyExtractor}
      style={[styles.list, style]}
      contentContainerStyle={[styles.contentContainer, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: spacing.lg,
  },
  itemWrapper: {
    marginBottom: spacing.md,
  },
  touchableItem: {
    overflow: 'hidden',
  },
});

export default AnimatedList;