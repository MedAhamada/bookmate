import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TextStyle,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  X,
  FileText,
  BookOpen,
  Type,
  AlignLeft,
} from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme, Theme } from '@/constants/theme';
import RichTextEditor from '@/components/RichTextEditor';
import { useBookLocalData } from '@/hooks/useBookLocalData';

export default function AddNoteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme, insets.bottom);

  const { addNote } = useBookLocalData(id as string);

  const [text, setText] = useState('');
  const [title, setTitle] = useState('');

  const modalTitle = 'Nouvelle note';
  const Icon = FileText;
  const iconColor = theme.secondary;

  // Helper pour vérifier si le HTML contient du vrai contenu
  const hasContent = (html: string) => {
    const stripped = html.replace(/<[^>]*>/g, '').trim();
    return stripped.length > 0;
  };

  const handleSubmit = () => {
    if (!hasContent(text)) return;

    addNote({
      text: text,
      title: title.trim() || undefined,
    });

    // Reset form and go back
    router.back();
  };

  const handleClose = () => {
    setText('');
    setTitle('');
    router.back();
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
        style={styles.keyboardAvoid}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: iconColor + '20' },
              ]}
            >
              <Icon size={22} color={iconColor} />
            </View>
            <View>
              <Text style={styles.modalTitle as TextStyle}>
                {modalTitle}
              </Text>
              <Text style={styles.modalSubtitle as TextStyle}>
                Notez vos réflexions
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeButton}
          >
            <X size={24} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
        >
          <View style={styles.form}>
            {/* Titre */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Type size={16} color={theme.textTertiary} />
                <Text style={styles.label as TextStyle}>Titre</Text>
                <Text style={styles.optional as TextStyle}>
                  optionnel
                </Text>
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

            {/* Zone de texte principale */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <AlignLeft size={16} color={theme.textTertiary} />
                <Text style={styles.label as TextStyle}>
                  Contenu
                </Text>
                <Text style={styles.required as TextStyle}>*</Text>
              </View>
              <View style={styles.textAreaContainer}>
                <RichTextEditor
                  value={text}
                  onChange={setText}
                  placeholder="Partagez vos pensées, réflexions ou analyses sur ce livre..."
                  theme={theme}
                  minHeight={180}
                />
              </View>
            </View>

            {/* Conseils d'écriture */}
            <View style={styles.tipsContainer}>
              <BookOpen size={16} color={theme.textTertiary} />
              <Text style={styles.tipsText as TextStyle}>
                Astuce : Notez vos impressions à chaud, vos questions ou les liens avec d'autres lectures.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleClose}
          >
            <Text style={styles.cancelButtonText as TextStyle}>
              Annuler
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: iconColor },
              !hasContent(text) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!hasContent(text)}
          >
            <Icon size={18} color="#FFFFFF" />
            <Text style={styles.submitButtonText as TextStyle}>
              Enregistrer
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
      alignItems: 'flex-start',
      paddingHorizontal: 20,
      paddingVertical: 16,
      paddingTop: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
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
      paddingBottom: 30,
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
      // paddingBottom: Math.max(bottomInset, 24) + 16,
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

