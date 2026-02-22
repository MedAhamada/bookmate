import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { findBook, updateBook } from '@/lib/api';
import { BookFormData, Book } from '@/types/database';
import { ArrowLeft } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import BookForm from '@/components/BookForm';

export default function EditBookScreen() {
  const { id } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: any = createStyles(theme);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [formData, setFormData] = useState<BookFormData>({
    title: '',
    authors: '',
    isbn: '',
    genre: '',
    cover_image_url: '',
    description: '',
    // defaults for new fields
    language: 'fr',
    condition: 'good',
    copies: 1,
  });

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    try {
      const { data, error } = await findBook(id as string);

      if (error) throw error;

      if (data) {
        setFormData({
          title: data.title,
          authors: data.authors,
          isbn: data.isbn || '',
          genre: data.genre || '',
          cover_image_url: data.cover_image_url || '',
          description: data.description || '',
          language: data.language || 'fr',
          condition: data.condition || 'good',
          copies: typeof data.copies === 'number' ? data.copies : 1,
        });
      }
    } catch (error) {
      console.error('Error fetching book:', error);
      Alert.alert('Erreur', 'Impossible de charger le livre');
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (submittedData: BookFormData) => {
    setLoading(true);
    try {
      const { error } = await updateBook(
        id as string,
        {
          title: submittedData.title.trim(),
          authors: submittedData.authors.trim(),
          isbn: submittedData.isbn?.trim() || null,
          genre: submittedData.genre?.trim() || null,
          cover_image_url: submittedData.cover_image_url?.trim() || null,
          description: submittedData.description?.trim() || null,
          // new fields
          language: submittedData.language || 'fr',
          condition: submittedData.condition || 'good',
          copies:
            typeof submittedData.copies === 'number' ? submittedData.copies : 1,
        } as any,
      );

      if (error) throw error;

      Alert.alert('Succès', 'Le livre a été modifié', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom'] as Edge[]}>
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
          <Text style={styles.headerTitle}>Modifier le livre</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          {formData && (
            <BookForm
              theme={theme}
              formData={formData}
              loading={loading}
              onSubmit={handleSubmit}
            />
          )}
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
    form: {
      gap: 20,
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.text,
    },
    required: {
      color: theme.error,
    },
    input: {
      height: 48,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      fontSize: 16,
      color: theme.text,
    },
    inputError: {
      borderColor: theme.error,
    },
    textArea: {
      height: 100,
      paddingTop: 12,
      paddingBottom: 12,
    },
    errorText: {
      fontSize: 12,
      color: theme.error,
    },
    submitButton: {
      height: 48,
      backgroundColor: theme.primary,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 8,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    selectRow: {
      flexDirection: 'row',
      gap: 8,
      flexWrap: 'wrap',
    },
    selectOption: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    selectOptionActive: {
      borderColor: theme.primary,
      backgroundColor: theme.primary + '20',
    },
    selectText: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '600',
    },
  });
