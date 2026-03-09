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
  StyleProp,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { createBorrowing, findAvailableBooks } from '@/lib/api';
import { ArrowLeft, BookMarked, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  formatDateDisplay,
  getDefaultReturnDate,
  parseDateYMD,
} from '@/util/date';
import CustomAlert from '@/components/ui/CustomAlert';
import { useAlert } from '@/hooks/useAlert';
import { useForm, Controller } from 'react-hook-form';
import SearchableSelect from '@/components/SearchableSelect';
import { Book, BorrowingFormData } from '@/types/database';

function formatDateYMD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface BorrowingFormFields extends BorrowingFormData {
  book_id?: string;
}

export default function AddBorrowingScreen() {
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: StyleProp<any> = createStyles(theme);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const { alertProps, showAlert } = useAlert();
  const [books, setBooks] = useState<Book[]>([]);
  const defaultReturnDate = getDefaultReturnDate();
  const [selectedReturnDate, setSelectedReturnDate] = useState(() =>
    parseDateYMD(defaultReturnDate),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<BorrowingFormFields>({
    defaultValues: {
      book_id: '',
      book_title: '',
      book_author: '',
      lender_name: '',
      expected_return_date: defaultReturnDate,
      notes: '',
    },
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const result = await findAvailableBooks();
      if (result.error) throw result.error;
      setBooks(result.data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des livres:', error);
      showAlert({
        title: 'Erreur',
        message: 'Impossible de charger les livres',
      });
    } finally {
      setLoadingData(false);
    }
  };

  const handleSelectBook = (bookId: string) => {
    const selectedBook = books.find((b) => b.id === bookId);
    if (selectedBook) {
      setValue('book_id', bookId);
      setValue('book_title', selectedBook.title);
      setValue('book_author', selectedBook.authors || '');
    }
  };

  const onSubmit = async (data: BorrowingFormFields) => {
    if (!data.expected_return_date) {
      showAlert({
        title: 'Erreur',
        message: 'Veuillez sélectionner une date de retour',
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await createBorrowing({
        book_title: data.book_title,
        book_author: data.book_author || undefined,
        lender_name: data.lender_name.trim(),
        expected_return_date: new Date(data.expected_return_date).toISOString(),
        borrow_date: new Date().toISOString(),
        notes: data.notes?.trim() || undefined,
        book_id: data.book_id || undefined,
      });

      if (error) throw error;

      showAlert({
        title: 'Succès',
        message: "L'emprunt a été enregistré",
        buttons: [{ text: 'OK', onPress: () => router.back() }],
      });
    } catch (error: any) {
      showAlert({
        title: 'Erreur',
        message: error.message || 'Une erreur est survenue',
      });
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
    <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Hero ── */}
          <View style={styles.hero}>
            <LinearGradient
              colors={[theme.secondary, '#059669', theme.secondary + 'AA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              disabled={loading}
            >
              <ArrowLeft size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.heroIconWrapper}>
              <BookMarked size={40} color="rgba(255,255,255,0.9)" />
            </View>
            <Text style={styles.heroTitle}>Nouvel emprunt</Text>
            <Text style={styles.heroSubtitle}>
              Enregistrez un livre qu'on vous a prêté
            </Text>
          </View>

          <View style={styles.form}>
            {/* Sélection du livre */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  Livre <Text style={styles.required}>*</Text>
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/book/add')}
                  disabled={loading}
                >
                  <Plus size={20} color={theme.secondary} />
                </TouchableOpacity>
              </View>
              {books.length === 0 ? (
                <Text style={styles.noDataText}>
                  Aucun livre disponible. Ajoutez d'abord des livres à votre
                  bibliothèque.
                </Text>
              ) : (
                <Controller
                  control={control}
                  name="book_id"
                  rules={{ required: 'Veuillez sélectionner un livre' }}
                  render={({ field: { value } }) => (
                    <SearchableSelect
                      items={books.map((book) => ({
                        id: book.id,
                        label: book.title,
                        subtitle: book.authors,
                      }))}
                      selectedId={value || ''}
                      onSelect={handleSelectBook}
                      placeholder="Sélectionner un livre..."
                      searchPlaceholder="Rechercher par titre, auteur..."
                      theme={theme}
                      disabled={loading}
                      error={!!errors.book_id}
                      noItemsText="Aucun livre trouvé"
                    />
                  )}
                />
              )}
              {errors.book_id && (
                <Text style={styles.errorText}>{errors.book_id.message}</Text>
              )}
            </View>

            {/* Prêteur */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Prêté par <Text style={styles.required}>*</Text>
              </Text>
              <Controller
                control={control}
                name="lender_name"
                rules={{ required: 'Le nom du prêteur est requis' }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <TextInput
                      style={[
                        styles.input,
                        errors.lender_name && styles.inputError,
                      ]}
                      placeholder="Nom de la personne qui vous prête..."
                      placeholderTextColor={theme.textTertiary}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      editable={!loading}
                    />
                    {errors.lender_name && (
                      <Text style={styles.errorText}>
                        {errors.lender_name.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            {/* Date de retour */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Date de retour prévue <Text style={styles.required}>*</Text>
              </Text>
              <Controller
                control={control}
                name="expected_return_date"
                rules={{
                  required: 'Veuillez saisir une date de retour prévue',
                }}
                render={({ field: { onChange, value } }) => (
                  <>
                    <TouchableOpacity
                      style={[
                        styles.input,
                        styles.dateButton,
                        errors.expected_return_date && styles.inputError,
                      ]}
                      onPress={() => setShowDatePicker(true)}
                      disabled={loading}
                    >
                      <Text
                        style={
                          value
                            ? styles.dateText
                            : [styles.dateText, styles.datePlaceholder]
                        }
                      >
                        {value
                          ? formatDateDisplay(parseDateYMD(value))
                          : formatDateDisplay(selectedReturnDate)}
                      </Text>
                    </TouchableOpacity>
                    {showDatePicker && (
                      <DateTimePicker
                        value={selectedReturnDate}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(_, date) => {
                          if (Platform.OS !== 'ios') {
                            setShowDatePicker(false);
                          }
                          if (date) {
                            setSelectedReturnDate(date);
                            onChange(formatDateYMD(date));
                          }
                        }}
                      />
                    )}
                    <Text style={styles.helperText}>Format: JJ/MM/AAAA</Text>
                    {errors.expected_return_date && (
                      <Text style={styles.errorText}>
                        {errors.expected_return_date.message}
                      </Text>
                    )}
                  </>
                )}
              />
            </View>

            {/* Notes */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notes (optionnel)</Text>
              <Controller
                control={control}
                name="notes"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Notes supplémentaires..."
                    placeholderTextColor={theme.textTertiary}
                    value={value}
                    onChangeText={onChange}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    editable={!loading}
                  />
                )}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                (loading || books.length === 0) && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={loading || books.length === 0}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>
                  Enregistrer l'emprunt
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <CustomAlert {...alertProps} theme={theme} />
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
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 40,
    },
    // ── Hero ──
    hero: {
      height: 220,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: 28,
      overflow: 'hidden',
    },
    backButton: {
      position: 'absolute',
      top: 16,
      left: 16,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(0,0,0,0.25)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    heroIconWrapper: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(255,255,255,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 14,
    },
    heroTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: '#FFFFFF',
      letterSpacing: 0.3,
    },
    heroSubtitle: {
      fontSize: 13,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 4,
    },
    // ── Form ──
    form: {
      gap: 20,
      paddingHorizontal: 20,
      paddingTop: 24,
    },
    inputGroup: {
      gap: 8,
    },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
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
    dateButton: {
      justifyContent: 'center',
    },
    dateText: {
      fontSize: 16,
      color: theme.text,
    },
    datePlaceholder: {
      color: theme.textTertiary,
    },
    textArea: {
      height: 100,
      paddingTop: 12,
      paddingBottom: 12,
    },
    helperText: {
      fontSize: 12,
      color: theme.textTertiary,
    },
    errorText: {
      fontSize: 12,
      color: theme.error,
    },
    noDataText: {
      fontSize: 14,
      color: theme.textSecondary,
      fontStyle: 'italic',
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
  });
