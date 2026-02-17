import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { Plus } from 'lucide-react-native';

type Action = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
};

type Props = {
  actions: Action[];
};

const ACTION_HEIGHT = 20;
const ACTION_GAP = 10;
const FAB_SIZE = 56;

export default function FAB({ actions }: Props) {
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? require('@/constants/theme').darkTheme : require('@/constants/theme').lightTheme;
  const insets = useSafeAreaInsets();

  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: open ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 70,
    }).start();
  }, [open, anim]);

  const toggle = () => setOpen((v) => !v);

  // Reverse so last action is closest to FAB
  const renderedActions = [...actions].slice().reverse();

  return (
    <View pointerEvents="box-none" style={styles.container}>
      {/* Each action with its own absolute position */}
      {renderedActions.map((action, index) => {
        // Calculate bottom position for each action
        // FAB is at: 16 + insets.bottom
        // First action (index 0): starts at FAB position, animates up by (ACTION_HEIGHT + ACTION_GAP)
        // Each subsequent action goes higher
        const baseBottom = 16 + insets.bottom + FAB_SIZE + ACTION_GAP;
        const actionBottom = baseBottom + index * (ACTION_HEIGHT + ACTION_GAP);

        const opacity = anim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, 0.7, 1],
        });

        const scale = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.7, 1],
        });

        const translateY = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -index * (ACTION_HEIGHT + ACTION_GAP) - ACTION_GAP],
        });

        return (
          <Animated.View
            key={action.id}
            style={[
              styles.actionContainer,
              {
                bottom: actionBottom,
                opacity,
                transform: [{ translateY }, { scale }],
              },
            ]}
            pointerEvents="box-none"
          >
            <TouchableOpacity
              activeOpacity={0.8}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => {
                action.onPress();
                setOpen(false);
              }}
              style={[styles.actionButton, { backgroundColor: theme.card }]}
            >
              <View style={styles.actionContent}>{action.icon}</View>
              <Text
                style={[styles.actionLabel as any, { color: theme.text }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}

      {/* Main FAB Button */}
      <View
        style={[
          styles.fabContainer,
          { bottom: 16 + insets.bottom },
        ]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          onPress={toggle}
          activeOpacity={0.85}
          style={[styles.fabButton, { backgroundColor: theme.primary }]}
        >
          <Animated.View
            style={{
              transform: [
                {
                  rotate: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '45deg'],
                  }),
                },
              ],
            }}
          >
            <Plus size={20} color="#fff" />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 16,
    left: 0,
    bottom: 0,
    top: 0,
    pointerEvents: 'box-none',
  },
  actionContainer: {
    position: 'absolute',
    right: 16,
    alignItems: 'flex-end',
  },
  fabContainer: {
    position: 'absolute',
    right: 16,
    alignItems: 'flex-end',
  },
  fabButton: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  actionContent: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: 'transparent',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    maxWidth: 160,
  },
});
