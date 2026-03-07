import React, { useState } from 'react';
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
import { createBorrowing } from '@/lib/api';
import { ArrowLeft, BookMarked } from 'lucide-react-native';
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

function formatDateYMD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function AddBorrowingScreen() {
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: StyleProp<any> = createStyles(theme);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useAlert();
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [lenderName, setLenderName] = useState('');
  const defaultReturnDate = getDefaultReturnDate();
  const [expectedReturnDate, setExpectedReturnDate] =
    useState(defaultReturnDate);
  const [selectedReturnDate, setSelectedReturnDate] = useState(() =>
    parseDateYMD(defaultReturnDate),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<any>({});

  const validateForm = (): boolean => {
    const newErrors: any = {};

    if (!bookTitle.trim()) {
      newErrors.bookTitle = 'Le titre du livre est requis';
    }
    if (!lenderName.trim()) {
      newErrors.lenderName = 'Le nom du prêteur est requis';
    }
    if (!expectedReturnDate) {
      newErrors.date = 'Veuillez saisir une date de retour prévue';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const { error } = await createBorrowing({
        book_title: bookTitle.trim(),
        book_author: bookAuthor.trim() || undefined,
        lender_name: lenderName.trim(),
        expected_return_date: new Date(expectedReturnDate).toISOString(),
        borrow_date: new Date().toISOString(),
        notes: notes.trim() || undefined,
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
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Titre du livre <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.bookTitle && styles.inputError]}
                placeholder="Titre du livre emprunté..."
                placeholderTextColor={theme.textTertiary}
                value={bookTitle}
                onChangeText={(text) => {
                  setBookTitle(text);
                  if (errors.bookTitle)
                    setErrors((prev: any) => ({
                      ...prev,
                      bookTitle: undefined,
                    }));
                }}
                editable={!loading}
              />
              {errors.bookTitle && (
                <Text style={styles.errorText}>{errors.bookTitle}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Auteur (optionnel)</Text>
              <TextInput
                style={styles.input}
                placeholder="Auteur du livre..."
                placeholderTextColor={theme.textTertiary}
                value={bookAuthor}
                onChangeText={setBookAuthor}
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Prêté par <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.lenderName && styles.inputError]}
                placeholder="Nom de la personne qui vous prête..."
                placeholderTextColor={theme.textTertiary}
                value={lenderName}
                onChangeText={(text) => {
                  setLenderName(text);
                  if (errors.lenderName)
                    setErrors((prev: any) => ({
                      ...prev,
                      lenderName: undefined,
                    }));
                }}
                editable={!loading}
              />
              {errors.lenderName && (
                <Text style={styles.errorText}>{errors.lenderName}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Date de retour prévue <Text style={styles.required}>*</Text>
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
                    if (Platform.OS !== 'ios') setShowDatePicker(false);
                    if (date) {
                      setSelectedReturnDate(date);
                      setExpectedReturnDate(formatDateYMD(date));
                      if (errors.date)
                        setErrors((prev: any) => ({
                          ...prev,
                          date: undefined,
                        }));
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
                loading && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={loading}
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
