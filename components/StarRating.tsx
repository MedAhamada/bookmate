import React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Star } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { Theme } from '@/constants/theme';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  theme: Theme;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function StarItem({
  filled,
  size,
  onPress,
  readonly,
  theme,
}: {
  filled: boolean;
  size: number;
  onPress: () => void;
  readonly: boolean;
  theme: Theme;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (readonly) return;
    scale.value = withSequence(
      withSpring(1.3, { damping: 10, stiffness: 400 }),
      withSpring(1, { damping: 10, stiffness: 400 }),
    );
    onPress();
  };

  return (
    <AnimatedTouchable
      onPress={handlePress}
      disabled={readonly}
      style={[styles.starButton, animatedStyle]}
      activeOpacity={0.7}
    >
      <Star
        size={size}
        color={filled ? '#FBBF24' : theme.textTertiary}
        fill={filled ? '#FBBF24' : 'transparent'}
        strokeWidth={1.5}
      />
    </AnimatedTouchable>
  );
}

export default function StarRating({
  rating,
  maxRating = 5,
  size = 28,
  onChange,
  readonly = false,
  theme,
}: StarRatingProps) {
  const stars = [];
  for (let i = 0; i < maxRating; i++) {
    stars.push(
      <StarItem
        key={i}
        filled={i < rating}
        size={size}
        onPress={() => onChange?.(i + 1)}
        readonly={readonly}
        theme={theme}
      />,
    );
  }

  return <View style={styles.container}>{stars}</View>;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  starButton: {
    padding: 2,
  },
});
