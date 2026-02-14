import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { findBook, deleteBook } from '@/lib/api';
import { Book } from '@/types/database';
import { ArrowLeft, Edit, Trash2, BookOpen } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: any = createStyles(theme);
  const router = useRouter();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    try {
      const { data, error } = await findBook(id as string);

      if (error) throw error;
      setBook(data);
    } catch (error) {
      console.error('Error fetching book:', error);
      Alert.alert('Erreur', 'Impossible de charger les détails du livre');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Supprimer le livre',
      'Êtes-vous sûr de vouloir supprimer ce livre ? Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await deleteBook(id as string);

              if (error) throw error;

              Alert.alert('Succès', 'Le livre a été supprimé', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (error: any) {
              Alert.alert('Erreur', error.message || 'Une erreur est survenue');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!book) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText as any}>Livre introuvable</Text>
      </View>
    );
  }

  const languageLabel = (code?: string) => {
    switch (code) {
      case 'fr':
        return 'Français';
      case 'en':
        return 'English';
      case 'ar':
        return 'العربية';
      default:
        return 'Français';
    }
  };

  const conditionLabel = (code?: string) => {
    switch (code) {
      case 'new':
        return 'Neuf';
      case 'very_good':
        return 'Très bon';
      case 'good':
        return 'Bon';
      case 'poor':
        return 'Mauvais';
      default:
        return 'Bon';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top'] as any}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => router.push(`/book/edit/${id}` as any)}
          >
            <Edit size={20} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={handleDelete}>
            <Trash2 size={20} color={theme.error} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.coverContainer}>
          {book.cover_image_url ? (
            <Image
              source={{ uri: book.cover_image_url }}
              style={styles.coverImage}
              resizeMode="cover"
              onError={() => {
                // En cas d'erreur de chargement, afficher le placeholder
                console.log('Erreur de chargement de l\'image');
              }}
            />
          ) : (
            <View style={styles.coverPlaceholder}>
              <BookOpen size={48} color={theme.textTertiary} />
            </View>
          )}
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.title as any}>{book.title}</Text>
          <Text style={styles.authors as any}>{book.authors}</Text>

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
              ] as any}
            >
              {book.status === 'available' ? 'Disponible' : 'Emprunté'}
            </Text>
          </View>
        </View>

        <View style={styles.detailsSection}>
          {book.isbn && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel as any}>ISBN</Text>
              <Text style={styles.detailValue as any}>{book.isbn}</Text>
            </View>
          )}

          {book.genre && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel as any}>Genre</Text>
              <Text style={styles.detailValue as any}>{book.genre}</Text>
            </View>
          )}

          {/* New details: language, condition, copies */}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel as any}>Langue</Text>
            <Text style={styles.detailValue as any}>{languageLabel(book.language)}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel as any}>État</Text>
            <Text style={styles.detailValue as any}>{conditionLabel(book.condition)}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel as any}>Exemplaires</Text>
            <Text style={styles.detailValue as any}>{book.copies ?? 1}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel as any}>Date d'ajout</Text>
            <Text style={styles.detailValue as any}>
              {new Date(book.added_date).toLocaleDateString('fr-FR')}
            </Text>
          </View>

          {book.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.detailLabel as any}>Description</Text>
              <Text style={styles.description as any}>{book.description}</Text>
            </View>
          )}
        </View>

        {book.status === 'available' && (
          <View style={styles.actionSection}>
            <TouchableOpacity
              style={styles.loanButton}
              onPress={() =>
                router.push({
                  pathname: '/loan/add' as any,
                  params: { bookId: book!.id as string },
                })
              }
            >
              <Text style={styles.loanButtonText as any}>Prêter ce livre</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    centerContent: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    headerActions: {
      flexDirection: 'row',
      gap: 12,
    },
    iconButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      flex: 1,
    },
    coverContainer: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    coverImage: {
      width: 160,
      height: 240,
      borderRadius: 12,
    },
    coverPlaceholder: {
      width: 160,
      height: 240,
      borderRadius: 12,
      backgroundColor: theme.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    coverEmoji: {
      fontSize: 80,
    },
    infoSection: {
      paddingHorizontal: 20,
      alignItems: 'center',
      marginBottom: 32,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 8,
    },
    authors: {
      fontSize: 18,
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: 16,
    },
    statusBadge: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    statusText: {
      fontSize: 14,
      fontWeight: '600',
    },
    detailsSection: {
      paddingHorizontal: 20,
      marginBottom: 32,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    detailLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    detailValue: {
      fontSize: 14,
      color: theme.text,
    },
    descriptionContainer: {
      marginTop: 20,
    },
    description: {
      fontSize: 14,
      color: theme.text,
      lineHeight: 22,
      marginTop: 8,
    },
    actionSection: {
      paddingHorizontal: 20,
      paddingBottom: 32,
    },
    loanButton: {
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
    errorText: {
      fontSize: 16,
      color: theme.textSecondary,
    },
  });
