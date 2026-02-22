import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { BookMarked, BookOpen, BookCheck } from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import {
  getBookLocalData,
  BookProgressData,
  ReadingStatus,
} from '@/hooks/useBookLocalData';

interface BookCardProgressProps {
  bookId: string;
  theme: Theme;
  /** Change this value to force a re-fetch of local data */
  refreshKey?: number;
}

const STATUS_CONFIG: Record<
  ReadingStatus,
  { label: string; colorKey: keyof Theme }
> = {
  to_read: { label: 'À lire', colorKey: 'warning' },
  reading: { label: 'En cours', colorKey: 'primary' },
  read: { label: 'Lu', colorKey: 'success' },
};

function StatusIcon({
  status,
  size,
  color,
}: {
  status: ReadingStatus;
  size: number;
  color: string;
}) {
  switch (status) {
    case 'to_read':
      return <BookMarked size={size} color={color} />;
    case 'reading':
      return <BookOpen size={size} color={color} />;
    case 'read':
      return <BookCheck size={size} color={color} />;
  }
}

export default function BookCardProgress({
  bookId,
  theme,
  refreshKey,
}: BookCardProgressProps) {
  const [data, setData] = useState<BookProgressData | null>(null);

  useEffect(() => {
    let cancelled = false;
    getBookLocalData(bookId).then((d) => {
      if (!cancelled) setData(d);
    });
    return () => {
      cancelled = true;
    };
  }, [bookId, refreshKey]);

  if (!data) return null;

  const { readingStatus, currentPage, totalPages } = data;
  const config = STATUS_CONFIG[readingStatus];
  const color = theme[config.colorKey] as string;

  const percentage =
    totalPages > 0
      ? Math.min(Math.round((currentPage / totalPages) * 100), 100)
      : 0;
  const showBar = totalPages > 0;

  const getProgressColor = () => {
    if (percentage >= 100) return theme.success;
    if (percentage >= 75) return '#10B981';
    if (percentage >= 50) return theme.primary;
    if (percentage >= 25) return theme.primaryLight;
    return theme.primaryLight;
  };

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      {/* Reading status label */}
      <View style={[styles.statusRow, { backgroundColor: color + '15' }]}>
        <StatusIcon status={readingStatus} size={12} color={color} />
        <Text style={{ ...styles.statusLabel, color } as TextStyle}>
          {config.label}
        </Text>
      </View>

      {/* Mini progress bar (only if totalPages is set) */}
      {showBar && (
        <View style={styles.progressRow}>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill as ViewStyle,
                {
                  width: `${percentage}%` as any,
                  backgroundColor: getProgressColor(),
                },
              ]}
            />
          </View>
          <Text style={styles.progressText as TextStyle}>{percentage}%</Text>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      marginTop: 6,
      gap: 5,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 4,
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 6,
    },
    statusLabel: {
      fontSize: 11,
      fontWeight: '600',
    },
    progressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    progressBarBg: {
      flex: 1,
      height: 4,
      backgroundColor: theme.border,
      borderRadius: 2,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: 2,
    },
    progressText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.textSecondary,
      minWidth: 28,
      textAlign: 'right',
    },
  });
