import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { X, Info } from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import { BookLanguage, BookCondition } from '@/types/database';

export interface BookInfoData {
  genre?: string;
  language?: BookLanguage;
  condition?: BookCondition;
  copies?: number;
}

interface EditBookInfoModalProps {
  visible: boolean;
  bookInfo: BookInfoData;
  onClose: () => void;
  onSave: (info: BookInfoData) => void;
  theme: Theme;
}

const LANGUAGE_OPTIONS: { key: BookLanguage; label: string }[] = [
  { key: 'fr', label: 'Français' },
  { key: 'en', label: 'English' },
  { key: 'ar', label: 'العربية' },
];

const CONDITION_OPTIONS: { key: BookCondition; label: string }[] = [
  { key: 'new', label: 'Neuf' },
  { key: 'very_good', label: 'Très bon' },
  { key: 'good', label: 'Bon' },
  { key: 'poor', label: 'Mauvais' },
];

export default function EditBookInfoModal({
  visible,
  bookInfo,
  onClose,
  onSave,
  theme,
}: EditBookInfoModalProps) {
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState<BookLanguage>('fr');
  const [condition, setCondition] = useState<BookCondition>('good');
  const [copies, setCopies] = useState('1');

  const styles = createStyles(theme);

  useEffect(() => {
    if (visible) {
      setGenre(bookInfo.genre || '');
      setLanguage(bookInfo.language || 'fr');
      setCondition(bookInfo.condition || 'good');
      setCopies(bookInfo.copies?.toString() || '1');
    }
  }, [visible, bookInfo]);

  const handleSave = () => {
    const info: BookInfoData = {
      genre: genre.trim() || undefined,
      language,
      condition,
      copies: copies ? parseInt(copies, 10) || 1 : 1,
    };
    onSave(info);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.modalContainer}
            >
              <View style={styles.modalContent}>
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.headerTitle}>
                    <Info size={24} color={theme.primary} />
                    <Text style={styles.title}>Informations</Text>
                  </View>
                  <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <X size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
                  {/* Genre */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Genre</Text>
                    <TextInput
                      style={styles.input}
                      value={genre}
                      onChangeText={setGenre}
                      placeholder="Ex: Roman, Science-fiction, Essai..."
                      placeholderTextColor={theme.textTertiary}
                    />
                  </View>

                  {/* Language */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Langue</Text>
                    <View style={styles.chipsContainer}>
                      {LANGUAGE_OPTIONS.map((option) => {
                        const isSelected = language === option.key;
                        return (
                          <TouchableOpacity
                            key={option.key}
                            onPress={() => setLanguage(option.key)}
                            style={[
                              styles.chip,
                              {
                                backgroundColor: isSelected ? theme.primary + '20' : 'transparent',
                                borderColor: isSelected ? theme.primary : theme.border,
                              },
                            ]}
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                { color: isSelected ? theme.primary : theme.textSecondary },
                              ]}
                            >
                              {option.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Condition */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>État</Text>
                    <View style={styles.chipsContainer}>
                      {CONDITION_OPTIONS.map((option) => {
                        const isSelected = condition === option.key;
                        return (
                          <TouchableOpacity
                            key={option.key}
                            onPress={() => setCondition(option.key)}
                            style={[
                              styles.chip,
                              {
                                backgroundColor: isSelected ? theme.primary + '20' : 'transparent',
                                borderColor: isSelected ? theme.primary : theme.border,
                              },
                            ]}
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                { color: isSelected ? theme.primary : theme.textSecondary },
                              ]}
                            >
                              {option.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Copies */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Exemplaires</Text>
                    <TextInput
                      style={[styles.input, { width: 100 }]}
                      value={copies}
                      onChangeText={setCopies}
                      placeholder="1"
                      placeholderTextColor={theme.textTertiary}
                      keyboardType="number-pad"
                      maxLength={3}
                    />
                  </View>
                </ScrollView>

                {/* Actions */}
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={onClose}
                  >
                    <Text style={styles.cancelButtonText}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, styles.saveButton]}
                    onPress={handleSave}
                  >
                    <Text style={styles.saveButtonText}>Enregistrer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContainer: {
      maxHeight: '80%',
    },
    modalContent: {
      backgroundColor: theme.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: 20,
      paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginBottom: 20,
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
      padding: 4,
    },
    form: {
      paddingHorizontal: 20,
    },
    inputGroup: {
      marginBottom: 20,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: theme.text,
      borderWidth: 1,
      borderColor: theme.border,
    },
    chipsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    chip: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
      borderWidth: 1.5,
    },
    chipText: {
      fontSize: 14,
      fontWeight: '600',
    },
    actions: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    button: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: theme.surface,
      borderWidth: 1,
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

