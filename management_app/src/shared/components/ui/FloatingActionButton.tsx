// Floating Action Button Component
import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Pressable,
} from 'react-native';
import { colors, borderRadius, shadows, typography } from '@core/theme/colors';
import { useTheme } from '@core/theme/ThemeProvider';

interface FABAction {
  id: string;
  label: string;
  icon: string;
  color?: string;
  onPress: () => void;
}

interface FloatingActionButtonProps {
  mainIcon?: string;
  actions?: FABAction[];
  onMainPress?: () => void;
  position?: 'right' | 'center';
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  mainIcon = '+',
  actions,
  onMainPress,
  position = 'right',
}) => {
  const { isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const animation = new Animated.Value(0);

  const toggleMenu = () => {
    const toValue = isOpen ? 0 : 1;

    Animated.spring(animation, {
      toValue,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();

    setIsOpen(!isOpen);
  };

  const handlePress = () => {
    if (actions && actions.length > 0) {
      toggleMenu();
    } else {
      onMainPress?.();
    }
  };

  const handleActionPress = (action: FABAction) => {
    toggleMenu();
    setTimeout(() => action.onPress(), 200);
  };

  const rotation = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const overlayOpacity = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <Animated.View
          style={[
            styles.overlay,
            {
              opacity: overlayOpacity,
              backgroundColor: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.4)',
            },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={toggleMenu} />
        </Animated.View>
      )}

      <View
        style={[
          styles.container,
          position === 'center' ? styles.positionCenter : styles.positionRight,
        ]}
      >
        {/* Action buttons */}
        {actions &&
          actions.map((action, index) => {
            const translateY = animation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -(60 * (index + 1) + 10 * index)],
            });

            const scale = animation.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 0, 1],
            });

            const opacity = animation.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 0, 1],
            });

            return (
              <Animated.View
                key={action.id}
                style={[
                  styles.actionContainer,
                  {
                    transform: [{ translateY }, { scale }],
                    opacity,
                  },
                ]}
              >
                <TouchableOpacity
                  style={styles.labelContainer}
                  onPress={() => handleActionPress(action)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.label,
                      {
                        color: isDark
                          ? colors.neutral[100]
                          : colors.neutral[700],
                      },
                    ]}
                  >
                    {action.label}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: action.color || colors.primary[500] },
                  ]}
                  onPress={() => handleActionPress(action)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.actionIcon}>{action.icon}</Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}

        {/* Main FAB */}
        <TouchableOpacity
          style={styles.mainButton}
          onPress={handlePress}
          activeOpacity={0.9}
        >
          <Animated.Text
            style={[styles.mainIcon, { transform: [{ rotate: rotation }] }]}
          >
            {mainIcon}
          </Animated.Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 998,
  },
  container: {
    position: 'absolute',
    bottom: 90,
    alignItems: 'center',
    zIndex: 999,
  },
  positionRight: {
    right: 20,
  },
  positionCenter: {
    alignSelf: 'center',
    left: 0,
    right: 0,
  },
  mainButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  mainIcon: {
    fontSize: 32,
    color: colors.neutral[0],
    fontWeight: '300',
  },
  actionContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    bottom: 0,
  },
  actionButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  actionIcon: {
    fontSize: 20,
  },
  labelContainer: {
    backgroundColor: colors.neutral[0],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.lg,
    marginRight: 12,
    ...shadows.sm,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
  },
});
