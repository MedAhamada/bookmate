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
  Alert,
  StyleProp,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { createBorrowing } from '@/lib/api';
import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { formatDateDisplay, getDefaultReturnDate, parseDateYMD } from '@/util/date';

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
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [lenderName, setLenderName] = useState('');
  const defaultReturnDate = getDefaultReturnDate();
  const [expectedReturnDate, setExpectedReturnDate] = useState(defaultReturnDate);
  const [selectedReturnDate, setSelectedReturnDate] = useState(() =>
    parseDateYMD(defaultReturnDate)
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
        user_id: user!.id,
        book_title: bookTitle.trim(),
        book_author: bookAuthor.trim() || undefined,
        lender_name: lenderName.trim(),
        expected_return_date: expectedReturnDate,
        notes: notes.trim() || undefined,
        status: 'active',
      });

      if (error) throw error;

      Alert.alert('Succès', "L'emprunt a été enregistré", [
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
          <Text style={styles.headerTitle}>Nouvel emprunt</Text>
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
                Titre du livre <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.bookTitle && styles.inputError]}
                placeholder="Titre du livre emprunté..."
                placeholderTextColor={theme.textTertiary}
                value={bookTitle}
                onChangeText={(text) => {
                  setBookTitle(text);
                  if (errors.bookTitle) setErrors((prev: any) => ({ ...prev, bookTitle: undefined }));
                }}
                editable={!loading}
              />
              {errors.bookTitle && <Text style={styles.errorText}>{errors.bookTitle}</Text>}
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
                  if (errors.lenderName) setErrors((prev: any) => ({ ...prev, lenderName: undefined }));
                }}
                editable={!loading}
              />
              {errors.lenderName && <Text style={styles.errorText}>{errors.lenderName}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Date de retour prévue <Text style={styles.required}>*</Text>
              </Text>
              <TouchableOpacity
                style={[styles.input, styles.dateButton, errors.date && styles.inputError]}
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
                      if (errors.date) setErrors((prev: any) => ({ ...prev, date: undefined }));
                    }
                  }}
                />
              )}
              <Text style={styles.helperText}>Format: JJ/MM/AAAA</Text>
              {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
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
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>Enregistrer l'emprunt</Text>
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

