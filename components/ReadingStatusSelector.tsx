import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BookMarked, BookOpen, BookCheck } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { Theme } from '@/constants/theme';
import { ReadingStatus } from '@/hooks/useBookLocalData';

interface ReadingStatusSelectorProps {
  status: ReadingStatus;
  onChange: (status: ReadingStatus) => void;
  theme: Theme;
}

interface StatusOption {
  key: ReadingStatus;
  label: string;
  icon: React.ComponentType<{ size: number; color: string }>;
  color: string;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function StatusButton({
  option,
  isSelected,
  onPress,
  theme,
}: {
  option: StatusOption;
  isSelected: boolean;
  onPress: () => void;
  theme: Theme;
}) {
  const scale = useSharedValue(1);
  const Icon = option.icon;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(0.9, { damping: 10, stiffness: 400 }),
      withSpring(1, { damping: 10, stiffness: 400 }),
    );
    onPress();
  };

  const backgroundColor = isSelected ? option.color + '20' : 'transparent';
  const borderColor = isSelected ? option.color : theme.border;
  const textColor = isSelected ? option.color : theme.textSecondary;
  const iconColor = isSelected ? option.color : theme.textTertiary;

  return (
    <AnimatedTouchable
      onPress={handlePress}
      style={[
        styles.statusButton,
        animatedStyle,
        {
          backgroundColor,
          borderColor,
        },
      ]}
      activeOpacity={0.7}
    >
      <Icon size={20} color={iconColor} />
      <Text style={[styles.statusLabel, { color: textColor }]}>
        {option.label}
      </Text>
    </AnimatedTouchable>
  );
}

export default function ReadingStatusSelector({
  status,
  onChange,
  theme,
}: ReadingStatusSelectorProps) {
  const statusOptions: StatusOption[] = [
    {
      key: 'to_read',
      label: 'À lire',
      icon: BookMarked,
      color: theme.warning,
    },
    {
      key: 'reading',
      label: 'En cours',
      icon: BookOpen,
      color: theme.primary,
    },
    {
      key: 'read',
      label: 'Lu',
      icon: BookCheck,
      color: theme.success,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        Statut de lecture
      </Text>
      <View style={styles.buttonsContainer}>
        {statusOptions.map((option) => (
          <StatusButton
            key={option.key}
            option={option}
            isSelected={status === option.key}
            onPress={() => onChange(option.key)}
            theme={theme}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 6,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
