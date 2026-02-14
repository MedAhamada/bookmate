import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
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
  const [errors, setErrors] = useState<Partial<BookFormData>>({});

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

  const validateForm = (): boolean => {
    const newErrors: Partial<BookFormData> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis';
    }
    if (!formData.authors.trim()) {
      newErrors.authors = 'L\'auteur est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const { error } = await updateBook(id as string, {
        title: formData.title.trim(),
        authors: formData.authors.trim(),
        isbn: formData.isbn?.trim() || null,
        genre: formData.genre?.trim() || null,
        cover_image_url: formData.cover_image_url?.trim() || null,
        description: formData.description?.trim() || null,
        // new fields
        language: formData.language || 'fr',
        condition: formData.condition || 'good',
        copies: typeof formData.copies === 'number' ? formData.copies : 1,
      } as any);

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

  const updateFormData = (field: keyof BookFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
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
          <Text style={styles.headerTitle}>Modifier le livre</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Titre <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.title && styles.inputError]}
                placeholder="Le titre du livre"
                placeholderTextColor={theme.textTertiary}
                value={formData.title}
                onChangeText={(value) => updateFormData('title', value)}
                editable={!loading}
              />
              {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Auteur(s) <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.authors && styles.inputError]}
                placeholder="Nom de l'auteur"
                placeholderTextColor={theme.textTertiary}
                value={formData.authors}
                onChangeText={(value) => updateFormData('authors', value)}
                editable={!loading}
              />
              {errors.authors && (
                <Text style={styles.errorText}>{errors.authors}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ISBN</Text>
              <TextInput
                style={styles.input}
                placeholder="978-3-16-148410-0"
                placeholderTextColor={theme.textTertiary}
                value={formData.isbn}
                onChangeText={(value) => updateFormData('isbn', value)}
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Genre / Catégorie</Text>
              <TextInput
                style={styles.input}
                placeholder="Roman, Science-fiction, etc."
                placeholderTextColor={theme.textTertiary}
                value={formData.genre}
                onChangeText={(value) => updateFormData('genre', value)}
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>URL de la couverture</Text>
              <TextInput
                style={styles.input}
                placeholder="https://example.com/cover.jpg"
                placeholderTextColor={theme.textTertiary}
                value={formData.cover_image_url}
                onChangeText={(value) => updateFormData('cover_image_url', value)}
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Une brève description du livre..."
                placeholderTextColor={theme.textTertiary}
                value={formData.description}
                onChangeText={(value) => updateFormData('description', value)}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Langue</Text>
              <View style={styles.selectRow}>
                <TouchableOpacity
                  style={[styles.selectOption, formData.language === 'fr' && styles.selectOptionActive]}
                  onPress={() => updateFormData('language', 'fr')}
                >
                  <Text style={styles.selectText}>Français</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.selectOption, formData.language === 'en' && styles.selectOptionActive]}
                  onPress={() => updateFormData('language', 'en')}
                >
                  <Text style={styles.selectText}>English</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.selectOption, formData.language === 'ar' && styles.selectOptionActive]}
                  onPress={() => updateFormData('language', 'ar')}
                >
                  <Text style={styles.selectText}>العربية</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>État</Text>
              <View style={styles.selectRow}>
                <TouchableOpacity
                  style={[styles.selectOption, formData.condition === 'new' && styles.selectOptionActive]}
                  onPress={() => updateFormData('condition', 'new')}
                >
                  <Text style={styles.selectText}>Neuf</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.selectOption, formData.condition === 'very_good' && styles.selectOptionActive]}
                  onPress={() => updateFormData('condition', 'very_good')}
                >
                  <Text style={styles.selectText}>Très bon</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.selectOption, formData.condition === 'good' && styles.selectOptionActive]}
                  onPress={() => updateFormData('condition', 'good')}
                >
                  <Text style={styles.selectText}>Bon</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.selectOption, formData.condition === 'poor' && styles.selectOptionActive]}
                  onPress={() => updateFormData('condition', 'poor')}
                >
                  <Text style={styles.selectText}>Mauvais</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre d'exemplaires</Text>
              <TextInput
                style={styles.input}
                placeholder="1"
                keyboardType="numeric"
                value={String(formData.copies ?? 1)}
                onChangeText={(value) => {
                  const n = parseInt(value || '0', 10);
                  setFormData((prev) => ({ ...prev, copies: isNaN(n) ? 1 : Math.max(1, n) }));
                }}
                editable={!loading}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>Enregistrer les modifications</Text>
              )}
            </TouchableOpacity>
          </View>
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
      justifyContent: 'space-between',
      alignItems: 'center',
      height: 48,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
    },
    selectOption: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 12,
      borderRadius: 12,
    },
    selectOptionActive: {
      backgroundColor: theme.primary,
    },
    selectText: {
      fontSize: 16,
      color: theme.text,
    },
  });
