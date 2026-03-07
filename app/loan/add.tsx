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
import { Book, Borrower } from '@/types/database';
import {
  findAvailableBooks,
  findBorrowers,
  createLoanWithBookUpdate,
} from '@/lib/api';
import { ArrowLeft, BookUp, Plus } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  formatDateDisplay,
  getDefaultReturnDate,
  parseDateYMD,
} from '@/util/date';
import SearchableSelect from '@/components/SearchableSelect';
import CustomAlert from '@/components/ui/CustomAlert';
import { useAlert } from '@/hooks/useAlert';

function formatDateYMD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function AddLoanScreen() {
  const { bookId } = useLocalSearchParams();
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: StyleProp<any> = createStyles(theme);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const { alertProps, showAlert } = useAlert();
  const [books, setBooks] = useState<Book[]>([]);
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>(
    typeof bookId === 'string' ? bookId : '',
  );
  const [selectedBorrowerId, setSelectedBorrowerId] = useState<string>('');
  const defaultReturnDate = getDefaultReturnDate();
  const [expectedReturnDate, setExpectedReturnDate] =
    useState(defaultReturnDate);
  const [selectedReturnDate, setSelectedReturnDate] = useState(() =>
    parseDateYMD(defaultReturnDate),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [booksRes, borrowersRes] = await Promise.all([
        findAvailableBooks(),
        findBorrowers(),
      ]);

      if (booksRes.error) throw booksRes.error;
      if (borrowersRes.error) throw borrowersRes.error;

      setBooks(booksRes.data || []);
      setBorrowers(borrowersRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      showAlert({
        title: 'Erreur',
        message: 'Impossible de charger les données',
      });
    } finally {
      setLoadingData(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: any = {};

    if (!selectedBookId) {
      newErrors.book = 'Veuillez sélectionner un livre';
    }
    if (!selectedBorrowerId) {
      newErrors.borrower = 'Veuillez sélectionner un emprunteur';
    }
    if (!expectedReturnDate) {
      newErrors.date = 'Veuillez saisir une date de retour prévue';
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
      const { error } = await createLoanWithBookUpdate(
        {
          book_id: selectedBookId,
          borrower_id: selectedBorrowerId,
          expected_return_date: new Date(expectedReturnDate).toISOString(),
          notes: notes.trim() || undefined,
          status: 'active',
          loan_date: new Date().toISOString(),
        },
        selectedBookId,
      );

      if (error) throw error;

      showAlert({
        title: 'Succès',
        message: 'Le prêt a été enregistré',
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
              colors={[theme.primary, theme.primaryLight, theme.primary + 'AA']}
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
              <BookUp size={40} color="rgba(255,255,255,0.9)" />
            </View>
            <Text style={styles.heroTitle}>Nouveau prêt</Text>
            <Text style={styles.heroSubtitle}>
              Sélectionnez un livre et un emprunteur
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Livre <Text style={styles.required}>*</Text>
              </Text>
              {books.length === 0 ? (
                <Text style={styles.noDataText}>
                  Aucun livre disponible. Ajoutez d'abord des livres à votre
                  bibliothèque.
                </Text>
              ) : (
                <SearchableSelect
                  items={books.map((book) => ({
                    id: book.id,
                    label: book.title,
                    subtitle: book.authors,
                  }))}
                  selectedId={selectedBookId}
                  onSelect={(value) => {
                    setSelectedBookId(value);
                    if (errors.book) {
                      setErrors((prev: any) => ({ ...prev, book: undefined }));
                    }
                  }}
                  placeholder="Sélectionner un livre..."
                  searchPlaceholder="Rechercher par titre, auteur..."
                  theme={theme}
                  disabled={loading}
                  error={!!errors.book}
                  noItemsText="Aucun livre trouvé"
                />
              )}
              {errors.book && (
                <Text style={styles.errorText}>{errors.book}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  Emprunteur <Text style={styles.required}>*</Text>
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/borrower/add')}
                  disabled={loading}
                >
                  <Plus size={20} color={theme.primary} />
                </TouchableOpacity>
              </View>
              {borrowers.length === 0 ? (
                <Text style={styles.noDataText}>
                  Aucun emprunteur enregistré. Ajoutez d'abord un emprunteur.
                </Text>
              ) : (
                <SearchableSelect
                  items={borrowers.map((borrower) => ({
                    id: borrower.id,
                    label: borrower.name,
                    subtitle: borrower.email || borrower.phone || undefined,
                  }))}
                  selectedId={selectedBorrowerId}
                  onSelect={(value) => {
                    setSelectedBorrowerId(value);
                    if (errors.borrower) {
                      setErrors((prev: any) => ({
                        ...prev,
                        borrower: undefined,
                      }));
                    }
                  }}
                  placeholder="Sélectionner un emprunteur..."
                  searchPlaceholder="Rechercher par nom, email, téléphone..."
                  theme={theme}
                  disabled={loading}
                  error={!!errors.borrower}
                  noItemsText="Aucun emprunteur trouvé"
                />
              )}
              {errors.borrower && (
                <Text style={styles.errorText}>{errors.borrower}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Date de retour prevue <Text style={styles.required}>*</Text>
              </Text>
              <TouchableOpacity
                style={[
                  styles.input,
                  styles.dateButton,
                  errors.date && styles.inputError,
                ]}
                onPress={() => setShowDatePicker(true)}
                disabled={loading}
              >
                <Text
                  style={
                    expectedReturnDate
                      ? styles.dateText
                      : [styles.dateText, styles.datePlaceholder]
                  }
                >
                  {expectedReturnDate
                    ? formatDateDisplay(selectedReturnDate)
                    : formatDateDisplay(parseDateYMD(getDefaultReturnDate()))}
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
                      setExpectedReturnDate(formatDateYMD(date));
                      if (errors.date) {
                        setErrors((prev: any) => ({
                          ...prev,
                          date: undefined,
                        }));
                      }
                    }
                  }}
                />
              )}
              <Text style={styles.helperText}>Format: JJ/MM/AAAA</Text>
              {errors.date && (
                <Text style={styles.errorText}>{errors.date}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notes (optionnel)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Notes supplémentaires..."
                placeholderTextColor={theme.textTertiary}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                editable={!loading}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                (loading || books.length === 0 || borrowers.length === 0) &&
                  styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={loading || books.length === 0 || borrowers.length === 0}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>Enregistrer le prêt</Text>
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
    pickerContainer: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      overflow: 'hidden',
    },
    picker: {
      height: 48,
      color: theme.text,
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
    inputError: {
      borderColor: theme.error,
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
