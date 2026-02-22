import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Camera } from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import { Book } from '@/types/database';

interface BookInfoCardProps {
  book: Book;
  theme: Theme;
  onChangeCover?: () => void;
  coverLoading?: boolean;
}

export default function BookInfoCard({
  book,
  theme,
  onChangeCover,
  coverLoading,
}: BookInfoCardProps) {
  const styles = createStyles(theme);
  const router = useRouter();

  return (
    <View style={styles.bookInfoCard}>
      <TouchableOpacity
        style={styles.coverWrapper}
        onPress={onChangeCover}
        disabled={coverLoading || !onChangeCover}
        activeOpacity={0.8}
      >
        {book.cover_image_url ? (
          <View style={styles.coverShadowContainer}>
            <Image
              source={{ uri: book.cover_image_url }}
              style={styles.coverThumbnail}
              resizeMode="cover"
            />
          </View>
        ) : (
          <View style={[styles.coverShadowContainer, styles.coverPlaceholder]}>
            <Camera size={32} color={theme.textTertiary} />
            <Text
              style={{ color: theme.textTertiary, fontSize: 12, marginTop: 6 }}
            >
              Ajouter
            </Text>
          </View>
        )}
        <View
          style={[styles.coverEditBadge, { backgroundColor: theme.primary }]}
        >
          {coverLoading ? (
            <ActivityIndicator size={12} color="#fff" />
          ) : (
            <Camera size={14} color="#fff" />
          )}
        </View>
      </TouchableOpacity>

      <Text selectable={true} style={styles.bookTitle}>
        {book.title}
      </Text>
      <Text selectable={true} style={styles.bookAuthors}>
        {book.authors}
      </Text>

      <View
        style={[
          styles.statusBadge,
          {
            backgroundColor:
              book.status === 'available'
                ? theme.success + '20'
                : theme.warning + '20',
          },
        ]}
      >
        <Text
          style={[
            styles.statusText,
            {
              color:
                book.status === 'available' ? theme.success : theme.warning,
            },
          ]}
        >
          {book.status === 'available' ? 'Disponible' : 'Emprunté'}
        </Text>
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    bookInfoCard: {
      backgroundColor: theme.card,
      marginHorizontal: 16,
      borderRadius: 20,
      padding: 20,
      alignItems: 'center',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 5,
      marginBottom: 20,
    },
    coverWrapper: {
      position: 'relative' as const,
      marginTop: -60,
      marginBottom: 16,
    },
    coverShadowContainer: {
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 8,
    },
    coverThumbnail: {
      width: 120,
      height: 180,
      borderRadius: 12,
    },
    coverPlaceholder: {
      width: 120,
      height: 180,
      borderRadius: 12,
      backgroundColor: theme.surface,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      borderWidth: 2,
      borderColor: theme.border,
      borderStyle: 'dashed' as const,
    },
    coverEditBadge: {
      position: 'absolute' as const,
      bottom: -4,
      right: -4,
      width: 28,
      height: 28,
      borderRadius: 14,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      borderWidth: 2,
      borderColor: theme.card,
    },
    bookTitle: {
      fontSize: 22,
      fontWeight: 'bold' as const,
      color: theme.text,
      textAlign: 'center' as const,
      marginBottom: 6,
    },
    bookAuthors: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center' as const,
      marginBottom: 12,
    },
    statusBadge: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 20,
      marginBottom: 16,
    },
    statusText: {
      fontSize: 13,
      fontWeight: '600' as const,
    },
  });
