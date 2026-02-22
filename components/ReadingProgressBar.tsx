import React from 'react';
import { View, Text, StyleSheet, TextInput, TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Theme } from '@/constants/theme';

interface ReadingProgressBarProps {
  currentPage: number;
  totalPages: number;
  onCurrentPageChange?: (page: number) => void;
  onTotalPagesChange?: (pages: number) => void;
  editable?: boolean;
  theme: Theme;
}

export default function ReadingProgressBar({
  currentPage,
  totalPages,
  onCurrentPageChange,
  onTotalPagesChange,
  editable = true,
  theme,
}: ReadingProgressBarProps) {
  const percentage =
    totalPages > 0 ? Math.min((currentPage / totalPages) * 100, 100) : 0;
  const styles = createStyles(theme);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${percentage}%`,
  }));

  const getProgressColor = () => {
    if (percentage >= 100) return theme.success;
    if (percentage >= 75) return '#10B981';
    if (percentage >= 50) return theme.primary;
    if (percentage >= 25) return theme.primaryLight;
    return theme.primaryLight;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label as TextStyle}>Progression de lecture</Text>
        <Text style={styles.percentage as TextStyle}>
          {Math.round(percentage)}%
        </Text>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <Animated.View
            style={[
              styles.progressBarFill,
              animatedBarStyle,
              { backgroundColor: getProgressColor() },
            ]}
          />
        </View>
      </View>

      <View style={styles.pagesContainer}>
        {editable ? (
          <>
            <View style={styles.pageInputGroup}>
              <Text style={styles.pageLabel as TextStyle}>Page</Text>
              <TextInput
                style={styles.pageInput}
                value={currentPage > 0 ? String(currentPage) : ''}
                onChangeText={(text) => {
                  const num = parseInt(text, 10);
                  onCurrentPageChange?.(isNaN(num) ? 0 : num);
                }}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={theme.textTertiary}
              />
            </View>
            <Text style={styles.separator as TextStyle}>/</Text>
            <View style={styles.pageInputGroup}>
              <Text style={styles.pageLabel as TextStyle}>Total</Text>
              <TextInput
                style={styles.pageInput}
                value={totalPages > 0 ? String(totalPages) : ''}
                onChangeText={(text) => {
                  const num = parseInt(text, 10);
                  onTotalPagesChange?.(isNaN(num) ? 0 : num);
                }}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={theme.textTertiary}
              />
            </View>
          </>
        ) : (
          <Text style={styles.pagesText as TextStyle}>
            {currentPage} / {totalPages} pages
          </Text>
        )}
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      width: '100%',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    percentage: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.text,
    },
    progressBarContainer: {
      marginBottom: 12,
    },
    progressBarBackground: {
      height: 8,
      backgroundColor: theme.border,
      borderRadius: 4,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: 4,
    },
    pagesContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    pageInputGroup: {
      alignItems: 'center',
    },
    pageLabel: {
      fontSize: 11,
      color: theme.textTertiary,
      marginBottom: 4,
    },
    pageInput: {
      width: 70,
      height: 40,
      backgroundColor: theme.surface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      textAlign: 'center',
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
    },
    separator: {
      fontSize: 20,
      color: theme.textTertiary,
      marginTop: 16,
    },
    pagesText: {
      fontSize: 14,
      color: theme.textSecondary,
    },
  });
