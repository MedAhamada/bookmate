import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextStyle } from 'react-native';
import { FileText, Trash2 } from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import RichTextRenderer from './RichTextRenderer';

export interface NoteData {
  id: string;
  title?: string;
  content: string;
  createdAt: Date;
}

interface NoteCardProps {
  note: NoteData;
  onDelete?: (id: string) => void;
  theme: Theme;
}

export default function NoteCard({ note, onDelete, theme }: NoteCardProps) {
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <FileText size={18} color={theme.secondary} />
        </View>
        {note.title && <Text style={styles.title as TextStyle}>{note.title}</Text>}
        <Text style={styles.date as TextStyle}>
          {note.createdAt.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
          })}
        </Text>
        {onDelete && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDelete?.(note.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Trash2 size={16} color={theme.error} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <RichTextRenderer
          html={note.content}
          theme={theme}
          numberOfLines={4}
        />
      </View>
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
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
      gap: 8,
    },
    iconContainer: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: theme.secondary + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    title: {
      flex: 1,
      fontSize: 15,
      fontWeight: '600',
      color: theme.text,
    },
    date: {
      fontSize: 12,
      color: theme.textTertiary,
    },
    deleteButton: {
      padding: 4,
      marginLeft: 4,
    },
    content: {
      marginTop: 4,
    },
  });
