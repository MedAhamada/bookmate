import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TextStyle,
  Dimensions,
  ScrollView,
} from 'react-native';
import { X, Quote, FileText, BookOpen, Hash, Type, AlignLeft } from 'lucide-react-native';
import { Theme } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type ModalType = 'quote' | 'note';

interface AddContentModalProps {
  visible: boolean;
  type: ModalType;
  onClose: () => void;
  onSubmit: (data: { text: string; page?: number; title?: string }) => void;
  theme: Theme;
}

export default function AddContentModal({
  visible,
  type,
  onClose,
  onSubmit,
  theme,
}: AddContentModalProps) {
  const styles = createStyles(theme);
  const [text, setText] = useState('');
  const [page, setPage] = useState('');
  const [title, setTitle] = useState('');
  const textInputRef = useRef<TextInput>(null);

  const isQuote = type === 'quote';
  const modalTitle = isQuote ? 'Nouvelle citation' : 'Nouvelle note';
  const Icon = isQuote ? Quote : FileText;
  const iconColor = isQuote ? theme.primary : theme.secondary;

  // Focus sur le champ texte à l'ouverture
  useEffect(() => {
    if (visible) {
      setTimeout(() => {
        textInputRef.current?.focus();
      }, 300);
    }
  }, [visible]);

  // Compteur de caractères
  const charCount = text.length;
  const maxChars = isQuote ? 500 : 2000;

  const handleSubmit = () => {
    if (!text.trim()) return;

    onSubmit({
      text: text.trim(),
      page: page ? parseInt(page, 10) : undefined,
      title: title.trim() || undefined,
    });

    // Reset form
    setText('');
    setPage('');
    setTitle('');
    onClose();
  };

  const handleClose = () => {
    setText('');
    setPage('');
    setTitle('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoid}
          >
            <View style={styles.modalContainer}>
              {/* Handle bar */}
              <View style={styles.handleBar} />

              {/* Header */}
              <View style={styles.header}>
                <View style={styles.titleContainer}>
                  <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
                    <Icon size={22} color={iconColor} />
                  </View>
                  <View>
                    <Text style={styles.modalTitle as TextStyle}>{modalTitle}</Text>
                    <Text style={styles.modalSubtitle as TextStyle}>
                      {isQuote ? 'Capturez un passage marquant' : 'Notez vos réflexions'}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                  <X size={24} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.form}>
                  {/* Titre (pour les notes uniquement) */}
                  {!isQuote && (
                    <View style={styles.inputGroup}>
                      <View style={styles.labelRow}>
                        <Type size={16} color={theme.textTertiary} />
                        <Text style={styles.label as TextStyle}>Titre</Text>
                        <Text style={styles.optional as TextStyle}>optionnel</Text>
                      </View>
                      <TextInput
                        style={styles.input}
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Donnez un titre à votre note..."
                        placeholderTextColor={theme.textTertiary}
                        maxLength={100}
                      />
                    </View>
                  )}

                  {/* Zone de texte principale */}
                  <View style={styles.inputGroup}>
                    <View style={styles.labelRow}>
                      <AlignLeft size={16} color={theme.textTertiary} />
                      <Text style={styles.label as TextStyle}>
                        {isQuote ? 'Citation' : 'Contenu'}
                      </Text>
                      <Text style={styles.required as TextStyle}>*</Text>
                    </View>
                    <View style={styles.textAreaContainer}>
                      <TextInput
                        ref={textInputRef}
                        style={styles.textArea}
                        value={text}
                        onChangeText={(val) => setText(val.slice(0, maxChars))}
                        placeholder={
                          isQuote
                            ? '« Écrivez ici la citation qui vous a marqué... »'
                            : 'Partagez vos pensées, réflexions ou analyses sur ce livre...'
                        }
                        placeholderTextColor={theme.textTertiary}
                        multiline
                        textAlignVertical="top"
                        maxLength={maxChars}
                      />
                      {/* Compteur de caractères */}
                      <View style={styles.charCountContainer}>
                        <Text
                          style={[
                            styles.charCount as TextStyle,
                            charCount > maxChars * 0.9 && { color: theme.warning },
                            charCount >= maxChars && { color: theme.error },
                          ]}
                        >
                          {charCount} / {maxChars}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Numéro de page (pour les citations) */}
                  {isQuote && (
                    <View style={styles.inputGroup}>
                      <View style={styles.labelRow}>
                        <Hash size={16} color={theme.textTertiary} />
                        <Text style={styles.label as TextStyle}>Page</Text>
                        <Text style={styles.optional as TextStyle}>optionnel</Text>
                      </View>
                      <View style={styles.pageInputRow}>
                        <TextInput
                          style={styles.pageInput}
                          value={page}
                          onChangeText={setPage}
                          placeholder="N°"
                          placeholderTextColor={theme.textTertiary}
                          keyboardType="number-pad"
                          maxLength={5}
                        />
                        <Text style={styles.pageHint as TextStyle}>
                          Ajoutez le numéro de page pour retrouver facilement ce passage
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* Conseils d'écriture */}
                  <View style={styles.tipsContainer}>
                    <BookOpen size={16} color={theme.textTertiary} />
                    <Text style={styles.tipsText as TextStyle}>
                      {isQuote
                        ? 'Astuce : Incluez le contexte si nécessaire pour mieux comprendre la citation plus tard.'
                        : "Astuce : Notez vos impressions à chaud, vos questions ou les liens avec d'autres lectures."}
                    </Text>
                  </View>
                </View>
              </ScrollView>

              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
                  <Text style={styles.cancelButtonText as TextStyle}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    { backgroundColor: iconColor },
                    !text.trim() && styles.submitButtonDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={!text.trim()}
                >
                  <Icon size={18} color="#FFFFFF" />
                  <Text style={styles.submitButtonText as TextStyle}>
                    {isQuote ? 'Sauvegarder' : 'Enregistrer'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'flex-end',
    },
    keyboardAvoid: {
      width: '100%',
    },
    modalContainer: {
      backgroundColor: theme.background,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      minHeight: SCREEN_HEIGHT * 0.7,
      maxHeight: SCREEN_HEIGHT * 0.92,
    },
    handleBar: {
      width: 40,
      height: 4,
      backgroundColor: theme.border,
      borderRadius: 2,
      alignSelf: 'center',
      marginTop: 12,
      marginBottom: 8,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    titleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      flex: 1,
    },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.text,
    },
    modalSubtitle: {
      fontSize: 13,
      color: theme.textTertiary,
      marginTop: 2,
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
      gap: 20,
    },
    inputGroup: {
      gap: 10,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    label: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.text,
    },
    required: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.error,
    },
    optional: {
      fontSize: 13,
      color: theme.textTertiary,
      fontStyle: 'italic',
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
    textAreaContainer: {
      position: 'relative',
    },
    textArea: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 40,
      fontSize: 16,
      color: theme.text,
      minHeight: 180,
      lineHeight: 24,
    },
    charCountContainer: {
      position: 'absolute',
      bottom: 10,
      right: 14,
    },
    charCount: {
      fontSize: 12,
      color: theme.textTertiary,
    },
    pageInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    pageInput: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: theme.text,
      width: 80,
      textAlign: 'center',
    },
    pageHint: {
      flex: 1,
      fontSize: 13,
      color: theme.textTertiary,
      lineHeight: 18,
    },
    tipsContainer: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 14,
      marginTop: 8,
    },
    tipsText: {
      flex: 1,
      fontSize: 13,
      color: theme.textTertiary,
      lineHeight: 18,
    },
    actions: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingVertical: 16,
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    },
    cancelButton: {
      flex: 1,
      height: 52,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    cancelButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    submitButton: {
      flex: 1.5,
      height: 52,
      borderRadius: 14,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 8,
    },
    submitButtonDisabled: {
      opacity: 0.5,
    },
    submitButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });

