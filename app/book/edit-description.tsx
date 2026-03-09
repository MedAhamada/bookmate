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
import { X, FileText } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme, Theme } from '@/constants/theme';
import { updateBook } from '@/lib/api';
import { useAlert } from '@/hooks/useAlert';
import CustomAlert from '@/components/ui/CustomAlert';
import * as Haptics from 'expo-haptics';

export default function EditDescriptionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, description: initialDescription } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme, insets.bottom);

  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useAlert();

  useEffect(() => {
    if (initialDescription) {
      setText(
        Array.isArray(initialDescription)
          ? initialDescription[0]
          : initialDescription,
      );
    }
  }, [initialDescription]);

  const handleClose = () => {
    router.back();
  };

  const handleSave = async () => {
    if (!id) return;

    setLoading(true);
    try {
      const { error } = await updateBook(id as string, {
        description: text.trim() || undefined,
      });

      if (error) throw error;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error: any) {
      console.error('Error saving description:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showAlert({
        title: 'Erreur',
        message: error.message || 'Impossible de sauvegarder la description',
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
            <FileText size={24} color={theme.primary} />
            <Text style={styles.title as TextStyle}>Description</Text>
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
          {/* Description Input */}
          <View style={styles.form}>
            <TextInput
              style={styles.textArea}
              value={text}
              onChangeText={setText}
              placeholder="Ajouter une description..."
              placeholderTextColor={theme.textTertiary}
              multiline
              textAlignVertical="top"
              editable={!loading}
            />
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
            onPress={handleSave}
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
    },
    textArea: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: theme.text,
      minHeight: 200,
      lineHeight: 24,
      textAlignVertical: 'top',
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
