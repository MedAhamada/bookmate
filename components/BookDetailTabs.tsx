import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextStyle, Dimensions, LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Theme } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export type TabKey = 'details' | 'reading' | 'notes' | 'loans';

interface Tab {
  key: TabKey;
  label: string;
  icon?: React.ReactNode;
}

interface BookDetailTabsProps {
  tabs: Tab[];
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  theme: Theme;
}

export default function BookDetailTabs({
  tabs,
  activeTab,
  onTabChange,
  theme,
}: BookDetailTabsProps) {
  const styles = createStyles(theme);
  const activeIndex = tabs.findIndex((t) => t.key === activeTab);
  const tabWidth = SCREEN_WIDTH / tabs.length;

  const indicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: withTiming(activeIndex * tabWidth, {
            duration: 250,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
          }),
        },
      ],
    };
  });

  return (
    <View style={styles.container}>
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, { width: tabWidth }]}
              onPress={() => onTabChange(tab.key)}
              activeOpacity={0.7}
            >
              {tab.icon}
              <Text
                style={[
                  styles.tabText as TextStyle,
                  isActive && (styles.tabTextActive as TextStyle),
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
        <Animated.View
          style={[
            styles.indicator,
            { width: tabWidth },
            indicatorStyle,
          ]}
        />
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      backgroundColor: theme.background,
    },
    tabsContainer: {
      flexDirection: 'row',
      position: 'relative',
    },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      gap: 6,
    },
    tabText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textTertiary,
    },
    tabTextActive: {
      color: theme.primary,
      fontWeight: '600',
    },
    indicator: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      height: 3,
      backgroundColor: theme.primary,
      borderTopLeftRadius: 3,
      borderTopRightRadius: 3,
    },
  });
