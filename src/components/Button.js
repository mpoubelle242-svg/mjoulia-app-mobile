import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { colors, spacing, typography } from '../../design-system';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
}) => {
  const getButtonStyle = () => {
    let baseStyle = styles.button;
    if (variant === 'primary') {
      baseStyle = { ...baseStyle, ...styles.primary };
    } else if (variant === 'secondary') {
      baseStyle = { ...baseStyle, ...styles.secondary };
    } else if (variant === 'outline') {
      baseStyle = { ...baseStyle, ...styles.outline };
    } else if (variant === 'text') {
      baseStyle = { ...baseStyle, ...styles.text };
    }

    if (size === 'small') {
      baseStyle = { ...baseStyle, ...styles.small };
    } else if (size === 'large') {
      baseStyle = { ...baseStyle, ...styles.large };
    }

    if (disabled) {
      baseStyle = { ...baseStyle, ...styles.disabled };
    }

    return [baseStyle, style];
  };

  const getTextStyle = () => {
    let baseStyle = styles.text;
    if (variant === 'primary') {
      baseStyle = { ...baseStyle, ...styles.textPrimary };
    } else if (variant === 'secondary') {
      baseStyle = { ...baseStyle, ...styles.textSecondary };
    } else if (variant === 'outline') {
      baseStyle = { ...baseStyle, ...styles.textOutline };
    } else if (variant === 'text') {
      baseStyle = { ...baseStyle, ...styles.textText };
    }

    if (size === 'small') {
      baseStyle = { ...baseStyle, ...styles.textSmall };
    } else if (size === 'large') {
      baseStyle = { ...baseStyle, ...styles.textLarge };
    }

    if (disabled) {
      baseStyle = { ...baseStyle, ...styles.textDisabled };
    }

    return [baseStyle, textStyle];
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      testID="button"
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#FFFFFF' : colors.primary}
          size="small"
        />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text style={getTextStyle()}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 44,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  text: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.sm,
  },
  small: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: 36,
  },
  medium: {
    // default
  },
  large: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 52,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.xs,
  },
  text: {
    ...typography.button,
    textAlign: 'center',
  },
  textPrimary: {
    color: '#FFFFFF',
  },
  textSecondary: {
    color: '#FFFFFF',
  },
  textOutline: {
    color: colors.primary,
  },
  textText: {
    color: colors.primary,
    textTransform: 'none',
  },
  textSmall: {
    fontSize: 14,
  },
  textLarge: {
    fontSize: 18,
  },
  textDisabled: {
    opacity: 0.7,
  },
});

export default Button;