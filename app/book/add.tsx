import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { createBook } from '@/lib/api';
import { BookFormData, BookLanguage } from '@/types/database';
import { ArrowLeft, Scan } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import BookForm from '@/components/BookForm';

export default function AddBookScreen() {
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: any = createStyles(theme);
  const router = useRouter();
  const {
    authors,
    cover,
    isbn,
    title,
    description,
    genre,
    language: lng,
    publisher,
    publishedDate,
    pageCount,
  } = useLocalSearchParams();
  const initialData: BookFormData = {
    title: (title as string) || '',
    authors: (authors as string) || '',
    isbn: (isbn as string) || '',
    genre: (genre as string) || '',
    cover_image_url: (cover as string) || '',
    description: (description as string) || '',
    language: (lng as BookLanguage) || 'fr',
    condition: 'good',
    copies: 1,
    publisher: (publisher as string) || '',
    publishedDate: (publishedDate as string) || '',
    pageCount: pageCount ? parseInt(pageCount as string, 10) : undefined,
  };

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: BookFormData) => {
    setLoading(true);

    try {
      const { error } = await createBook({
        user_id: user!.id,
        title: data.title.trim(),
        authors: data.authors.trim(),
        isbn: data.isbn?.trim() || null,
        genre: data.genre?.trim() || null,
        cover_image_url: data.cover_image_url?.trim() || null,
        description: data.description?.trim() || null,
        status: 'available',
        // new fields
        language: data.language || 'fr',
        condition: data.condition || 'good',
        copies: typeof data.copies === 'number' ? data.copies : 1,
      } as any);

      if (error) throw error;

      Alert.alert('Succès', 'Le livre a été ajouté à votre bibliothèque', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            disabled={loading}
          >
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ajouter un livre</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.scanSection}>
            <TouchableOpacity
              style={styles.scanButton}
              onPress={() => router.push('/book/scan')}
            >
              <Scan size={20} color={theme.primary} />
              <Text style={styles.scanButtonText}>
                Scanner un code-barres ISBN
              </Text>
            </TouchableOpacity>
          </View>

          <BookForm
            theme={theme}
            formData={initialData}
            onSubmit={handleSubmit}
            loading={loading}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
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
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    content: {
      flex: 1,
    },
    contentContainer: {
      padding: 20,
    },
    scanSection: {
      marginBottom: 24,
    },
    scanButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.surface,
      borderWidth: 2,
      borderColor: theme.primary,
      borderRadius: 12,
      paddingVertical: 16,
    },
    scanButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.primary,
    },
  });
