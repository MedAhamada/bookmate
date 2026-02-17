import React from 'react';
import { View, Text, StyleSheet, TextStyle } from 'react-native';
import Svg, { Path, Circle, Line, G } from 'react-native-svg';
import { Theme } from '@/constants/theme';

interface ReadingStatsChartProps {
  /** Array of reading data, e.g. pages read per day for last 7 days */
  data: number[];
  labels?: string[];
  theme: Theme;
}

export default function ReadingStatsChart({
  data,
  labels = ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
  theme,
}: ReadingStatsChartProps) {
  const styles = createStyles(theme);

  const width = 300;
  const height = 120;
  const padding = { top: 20, right: 20, bottom: 30, left: 20 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxValue = Math.max(...data, 1);
  const points = data.map((value, index) => ({
    x: padding.left + (index / (data.length - 1)) * chartWidth,
    y: padding.top + chartHeight - (value / maxValue) * chartHeight,
  }));

  // Create smooth curve path
  const createPath = () => {
    if (points.length < 2) return '';

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];
      const midX = (current.x + next.x) / 2;

      path += ` Q ${current.x + (midX - current.x) / 2} ${current.y}, ${midX} ${(current.y + next.y) / 2}`;
      path += ` Q ${midX + (next.x - midX) / 2} ${next.y}, ${next.x} ${next.y}`;
    }

    return path;
  };

  // Create area path (for gradient fill effect)
  const createAreaPath = () => {
    if (points.length < 2) return '';

    const linePath = createPath();
    const lastPoint = points[points.length - 1];
    const firstPoint = points[0];

    return `${linePath} L ${lastPoint.x} ${padding.top + chartHeight} L ${firstPoint.x} ${padding.top + chartHeight} Z`;
  };

  const totalPages = data.reduce((sum, val) => sum + val, 0);
  const avgPages = Math.round(totalPages / data.length);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title as TextStyle}>Activité de lecture</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue as TextStyle}>{totalPages}</Text>
            <Text style={styles.statLabel as TextStyle}>pages cette semaine</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue as TextStyle}>{avgPages}</Text>
            <Text style={styles.statLabel as TextStyle}>pages/jour</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <Svg width={width} height={height}>
          {/* Grid lines */}
          <G opacity={0.3}>
            {[0, 0.5, 1].map((ratio, i) => (
              <Line
                key={i}
                x1={padding.left}
                y1={padding.top + chartHeight * (1 - ratio)}
                x2={width - padding.right}
                y2={padding.top + chartHeight * (1 - ratio)}
                stroke={theme.border}
                strokeWidth={1}
                strokeDasharray="4,4"
              />
            ))}
          </G>

          {/* Area fill */}
          <Path
            d={createAreaPath()}
            fill={theme.primary}
            opacity={0.15}
          />

          {/* Line */}
          <Path
            d={createPath()}
            stroke={theme.primary}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {points.map((point, index) => (
            <G key={index}>
              <Circle
                cx={point.x}
                cy={point.y}
                r={4}
                fill={theme.background}
                stroke={theme.primary}
                strokeWidth={2}
              />
            </G>
          ))}
        </Svg>

        {/* X-axis labels */}
        <View style={styles.xLabels}>
          {labels?.map((label, index) => (
            <Text key={index} style={styles.xLabel as TextStyle}>
              {label}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
    },
    header: {
      marginBottom: 16,
    },
    title: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      marginBottom: 12,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statItem: {
      flex: 1,
    },
    statValue: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.text,
    },
    statLabel: {
      fontSize: 12,
      color: theme.textTertiary,
      marginTop: 2,
    },
    statDivider: {
      width: 1,
      height: 40,
      backgroundColor: theme.border,
      marginHorizontal: 16,
    },
    chartContainer: {
      alignItems: 'center',
    },
    xLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: 300,
      paddingHorizontal: 20,
      marginTop: -25,
    },
    xLabel: {
      fontSize: 11,
      color: theme.textTertiary,
      textAlign: 'center',
      width: 20,
    },
  });
