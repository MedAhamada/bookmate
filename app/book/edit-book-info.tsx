import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TextStyle,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Info } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme, Theme } from '@/constants/theme';
import { updateBook } from '@/lib/api';
import { useAlert } from '@/hooks/useAlert';
import CustomAlert from '@/components/ui/CustomAlert';
import * as Haptics from 'expo-haptics';

export interface BookInfoData {
  genre?: string;
  language?: string;
  condition?: string;
  copies?: number;
  page_count?: number;
  publisher?: string;
  publication_date?: string;
}

const LANGUAGE_OPTIONS = [
  { label: 'Anglais', value: 'en' },
  { label: 'Arabe', value: 'ar' },
  { label: 'Français', value: 'fr' },
];

const CONDITION_OPTIONS = [
  { label: 'Neuf', value: 'new' },
  { label: 'Très bon état', value: 'very_good' },
  { label: 'Bon état', value: 'good' },
  { label: 'Mauvais état', value: 'poor' },
];

export default function EditBookInfoScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, bookInfo: bookInfoStr } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme, insets.bottom);

  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useAlert();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, errors },
  } = useForm<BookInfoData>({
    defaultValues: {
      genre: '',
      language: 'fr',
      condition: 'good',
      copies: 1,
      page_count: undefined,
      publisher: '',
      publication_date: '',
    },
  });

  useEffect(() => {
    if (bookInfoStr) {
      try {
        const info = JSON.parse(
          Array.isArray(bookInfoStr) ? bookInfoStr[0] : bookInfoStr,
        ) as BookInfoData;
        reset({
          genre: info.genre || '',
          language: info.language || 'fr',
          condition: info.condition || 'good',
          copies: info.copies || 1,
          page_count: info.page_count,
          publisher: info.publisher || '',
          publication_date: info.publication_date || '',
        });
      } catch (e) {
        // Handle parsing error
      }
    }
  }, [bookInfoStr, reset]);

  const handleClose = () => {
    router.back();
  };

  const onSubmit = async (data: BookInfoData) => {
    if (!id) return;

    setLoading(true);
    try {
      const bookInfo: BookInfoData = {
        genre: data.genre || undefined,
        language: data.language,
        condition: data.condition,
        copies: data.copies ? parseInt(data.copies.toString(), 10) : undefined,
        page_count: data.page_count
          ? parseInt(data.page_count.toString(), 10)
          : undefined,
        publisher: data.publisher || undefined,
        publication_date: data.publication_date || undefined,
      };

      const { error } = await updateBook(id as string, {
        genre: bookInfo.genre,
        language: bookInfo.language,
        condition: bookInfo.condition,
        copies: bookInfo.copies,
        page_count: bookInfo.page_count,
        publisher: bookInfo.publisher,
        publication_date: bookInfo.publication_date,
      });

      if (error) throw error;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error: any) {
      console.error('Error saving book info:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showAlert({
        title: 'Erreur',
        message: error.message || 'Impossible de sauvegarder les informations',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        translucent
        backgroundColor="transparent"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        // keyboardVerticalOffset={Platform.OS === 'android' ? 120 : 0}
        style={styles.keyboardAvoid}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Info size={24} color={theme.primary} />
            <Text style={styles.title as TextStyle}>Informations</Text>
          </View>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeButton}
            disabled={loading}
          >
            <X size={24} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            {/* Genre */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Genre</Text>
              <Controller
                control={control}
                name="genre"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={styles.input}
                    value={value || ''}
                    onChangeText={onChange}
                    placeholder="Ex: Roman, Science-fiction, Essai..."
                    placeholderTextColor={theme.textTertiary}
                    editable={!loading}
                  />
                )}
              />
            </View>

            {/* Language */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Langue</Text>
              <Controller
                control={control}
                name="language"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.optionsContainer}>
                    {LANGUAGE_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.optionButton,
                          value === option.value && styles.optionButtonActive,
                        ]}
                        onPress={() => !loading && onChange(option.value)}
                        disabled={loading}
                      >
                        <Text
                          style={
                            [
                              styles.optionButtonText,
                              value === option.value &&
                                styles.optionButtonTextActive,
                            ] as TextStyle
                          }
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>

            {/* Condition */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>État</Text>
              <Controller
                control={control}
                name="condition"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.optionsContainer}>
                    {CONDITION_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.optionButton,
                          value === option.value && styles.optionButtonActive,
                        ]}
                        onPress={() => !loading && onChange(option.value)}
                        disabled={loading}
                      >
                        <Text
                          style={
                            [
                              styles.optionButtonText,
                              value === option.value &&
                                styles.optionButtonTextActive,
                            ] as TextStyle
                          }
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>

            {/* Copies */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Nombre de copies</Text>
              <Controller
                control={control}
                name="copies"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={styles.input}
                    value={value ? value.toString() : ''}
                    onChangeText={(text) =>
                      onChange(text ? parseInt(text, 10) : undefined)
                    }
                    placeholder="1"
                    placeholderTextColor={theme.textTertiary}
                    keyboardType="number-pad"
                    editable={!loading}
                  />
                )}
              />
            </View>

            {/* Page count */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Nombre de pages</Text>
              <Controller
                control={control}
                name="page_count"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={styles.input}
                    value={value ? value.toString() : ''}
                    onChangeText={(text) =>
                      onChange(text ? parseInt(text, 10) : undefined)
                    }
                    placeholder="Ex: 350"
                    placeholderTextColor={theme.textTertiary}
                    keyboardType="number-pad"
                    editable={!loading}
                  />
                )}
              />
            </View>

            {/* Publisher */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Éditeur</Text>
              <Controller
                control={control}
                name="publisher"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={styles.input}
                    value={value || ''}
                    onChangeText={onChange}
                    placeholder="Ex: Gallimard, Penguin..."
                    placeholderTextColor={theme.textTertiary}
                    editable={!loading}
                  />
                )}
              />
            </View>

            {/* Publication date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Date de publication</Text>
              <Controller
                control={control}
                name="publication_date"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={styles.input}
                    value={value || ''}
                    onChangeText={onChange}
                    placeholder="Ex: 2020-05-15"
                    placeholderTextColor={theme.textTertiary}
                    editable={!loading}
                  />
                )}
              />
            </View>
          </View>
        </ScrollView>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleClose}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText as TextStyle}>Annuler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              styles.saveButton,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleSubmit(onSubmit)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText as TextStyle}>
                Enregistrer
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <CustomAlert {...alertProps} theme={theme} />
    </View>
  );
}

const createStyles = (theme: Theme, bottomInset: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    keyboardAvoid: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      paddingTop: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    headerTitle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.text,
    },
    closeButton: {
      padding: 8,
      marginTop: -4,
      marginRight: -4,
    },
    scrollContent: {
      flex: 1,
    },
    form: {
      padding: 20,
      paddingBottom: 30,
      gap: 16,
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.text,
    },
    input: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: theme.text,
    },
    optionsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    optionButton: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    optionButtonActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    optionButtonText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.text,
    },
    optionButtonTextActive: {
      color: '#FFFFFF',
    },
    actions: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingVertical: 16,
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      // paddingBottom: Math.max(bottomInset, 24) + 16,
    },
    button: {
      flex: 1,
      height: 52,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    cancelButton: {
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    cancelButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    saveButton: {
      backgroundColor: theme.primary,
    },
    saveButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });
