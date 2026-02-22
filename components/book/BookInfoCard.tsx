import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Theme } from '@/constants/theme';
import { Book } from '@/types/database';

interface BookInfoCardProps {
  book: Book;
  theme: Theme;
}

export default function BookInfoCard({ book, theme }: BookInfoCardProps) {
  const styles = createStyles(theme);
  const router = useRouter();

  return (
    <View style={styles.bookInfoCard}>
      {book.cover_image_url && (
        <View style={styles.coverShadowContainer}>
          <Image
            source={{ uri: book.cover_image_url }}
            style={styles.coverThumbnail}
            resizeMode="cover"
          />
        </View>
      )}

      <Text style={styles.bookTitle}>{book.title}</Text>
      <Text style={styles.bookAuthors}>{book.authors}</Text>

      <View
        style={[
          styles.statusBadge,
          {
            backgroundColor:
              book.status === 'available' ? theme.success + '20' : theme.warning + '20',
          },
        ]}
      >
        <Text
          style={[
            styles.statusText,
            { color: book.status === 'available' ? theme.success : theme.warning },
          ]}
        >
          {book.status === 'available' ? 'Disponible' : 'Emprunté'}
        </Text>
      </View>
      {/*
      {book.status === 'available' && (
        <TouchableOpacity
          style={styles.loanButton}
          onPress={() =>
            router.push({
              pathname: '/loan/add' as any,
              params: { bookId: book.id as string },
            })
          }
        >
          <Text style={styles.loanButtonText}>Prêter ce livre</Text>
        </TouchableOpacity>
      )}*/}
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
    coverShadowContainer: {
      marginTop: -60,
      marginBottom: 16,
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
    bookTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 6,
    },
    bookAuthors: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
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
      fontWeight: '600',
    },
    loanButton: {
      width: '100%',
      height: 48,
      backgroundColor: theme.primary,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loanButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });

