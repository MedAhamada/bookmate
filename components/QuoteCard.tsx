import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextStyle,
} from 'react-native';
import { Quote, Trash2 } from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import RichTextRenderer from './RichTextRenderer';

export interface QuoteData {
  id: string;
  text: string;
  page?: number;
  createdAt: Date;
}

interface QuoteCardProps {
  quote: QuoteData;
  onDelete?: (id: string) => void;
  theme: Theme;
}

export default function QuoteCard({ quote, onDelete, theme }: QuoteCardProps) {
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.quoteIconContainer}>
        <Quote size={20} color={theme.primary} fill={theme.primary + '30'} />
      </View>

      <View style={styles.content}>
        <View style={styles.quoteText}>
          <RichTextRenderer
            html={quote.text}
            theme={theme}
            baseStyle={{ fontStyle: 'italic', color: theme.text }}
          />
        </View>

        <View style={styles.footer}>
          {quote.page && (
            <Text style={styles.pageNumber as TextStyle}>
              Page {quote.page}
            </Text>
          )}
          <Text style={styles.date as TextStyle}>
            {quote.createdAt.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
        </View>
      </View>

      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete?.(quote.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Trash2 size={16} color={theme.error} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      borderLeftWidth: 3,
      borderLeftColor: theme.primary,
    },
    quoteIconContainer: {
      marginRight: 12,
      marginTop: 2,
    },
    content: {
      flex: 1,
    },
    quoteText: {
      marginBottom: 8,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    pageNumber: {
      fontSize: 12,
      color: theme.primary,
      fontWeight: '600',
      backgroundColor: theme.primary + '15',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
      overflow: 'hidden',
    },
    date: {
      fontSize: 12,
      color: theme.textTertiary,
    },
    deleteButton: {
      padding: 4,
      marginLeft: 8,
    },
  });
