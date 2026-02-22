import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import { Theme } from '@/constants/theme';
import { BookFormData } from '@/types/database';
import { useForm, Controller } from 'react-hook-form';

interface BookFormProps {
  theme: Theme;
  formData: BookFormData;
  loading: boolean;
  onSubmit: (data: BookFormData) => void;
}

export default function BookForm({
  theme,
  formData,
  loading,
  onSubmit,
}: BookFormProps) {
  const styles: any = createStyles(theme);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: formData,
  });

  return (
    <View style={styles.form}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>
          Titre <Text style={styles.required}>*</Text>
        </Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                style={[styles.input, errors.title && styles.inputError]}
                placeholder="Le titre du livre"
                placeholderTextColor={theme.textTertiary}
                value={value}
                onChangeText={onChange}
                editable={!loading}
                onBlur={onBlur}
                {...register('title', { required: 'Le titre est requis' })}
              />
              {errors.title && (
                <Text style={styles.errorText}>{errors.title.message}</Text>
              )}
            </>
          )}
          name="title"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>
          Auteur(s) <Text style={styles.required}>*</Text>
        </Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                style={[styles.input, errors.authors && styles.inputError]}
                placeholder="Nom de l'auteur"
                placeholderTextColor={theme.textTertiary}
                value={value}
                onChangeText={onChange}
                editable={!loading}
                onBlur={onBlur}
                {...register('authors', { required: "L'auteur est requis" })}
              />
              {errors.authors && (
                <Text style={styles.errorText}>{errors.authors.message}</Text>
              )}
            </>
          )}
          name="authors"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>ISBN</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="978-3-16-148410-0"
              placeholderTextColor={theme.textTertiary}
              value={value}
              onChangeText={onChange}
              editable={!loading}
              autoCapitalize="none"
              onBlur={onBlur}
            />
          )}
          name="isbn"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Genre / Catégorie</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Ex: Science-fiction, Histoire, etc."
              placeholderTextColor={theme.textTertiary}
              value={value}
              onChangeText={onChange}
              editable={!loading}
              onBlur={onBlur}
            />
          )}
          name="genre"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>URL de la couverture</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="https://example.com/cover.jpg"
              placeholderTextColor={theme.textTertiary}
              value={value}
              onChangeText={onChange}
              editable={!loading}
              autoCapitalize="none"
              onBlur={onBlur}
            />
          )}
          name="cover_image_url"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Description</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Une brève description du livre"
              placeholderTextColor={theme.textTertiary}
              value={value}
              onChangeText={onChange}
              editable={!loading}
              multiline
              onBlur={onBlur}
            />
          )}
          name="description"
        />
      </View>

      {/* Language selector */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Langue</Text>
        <Controller
          control={control}
          render={({ field: { onChange, value } }) => (
            <View style={styles.selectRow}>
              <TouchableOpacity
                style={[
                  styles.selectOption,
                  value === 'fr' && styles.selectOptionActive,
                ]}
                onPress={() => onChange('fr')}
              >
                <Text style={styles.selectText}>Français</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selectOption,
                  value === 'en' && styles.selectOptionActive,
                ]}
                onPress={() => onChange('en')}
              >
                <Text style={styles.selectText}>English</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selectOption,
                  value === 'ar' && styles.selectOptionActive,
                ]}
                onPress={() => onChange('ar')}
              >
                <Text style={styles.selectText}>العربية</Text>
              </TouchableOpacity>
            </View>
          )}
          name="language"
        />
      </View>

      {/* Condition selector */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>État</Text>
        <Controller
          control={control}
          render={({ field: { onChange, value } }) => (
            <View style={styles.selectRow}>
              <TouchableOpacity
                style={[
                  styles.selectOption,
                  value === 'new' && styles.selectOptionActive,
                ]}
                onPress={() => onChange('new')}
              >
                <Text style={styles.selectText}>Neuf</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selectOption,
                  value === 'very_good' && styles.selectOptionActive,
                ]}
                onPress={() => onChange('very_good')}
              >
                <Text style={styles.selectText}>Très bon</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selectOption,
                  value === 'good' && styles.selectOptionActive,
                ]}
                onPress={() => onChange('good')}
              >
                <Text style={styles.selectText}>Bon</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selectOption,
                  value === 'poor' && styles.selectOptionActive,
                ]}
                onPress={() => onChange('poor')}
              >
                <Text style={styles.selectText}>Mauvais</Text>
              </TouchableOpacity>
            </View>
          )}
          name="condition"
        />
      </View>

      {/* Copies input */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nombre d'exemplaires</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="1"
              placeholderTextColor={theme.textTertiary}
              value={value ? String(value) : ''}
              onChangeText={(text) => {
                const num = parseInt(text, 10);
                if (!isNaN(num) && num > 0) {
                  onChange(num);
                } else if (text === '') {
                  onChange(undefined);
                }
              }}
              editable={!loading}
              keyboardType="numeric"
              onBlur={onBlur}
            />
          )}
          name="copies"
        />
      </View>

      {/* Publisher input */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Éditeur</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Ex: Gallimard, Hachette, etc."
              placeholderTextColor={theme.textTertiary}
              value={value}
              onChangeText={onChange}
              editable={!loading}
              onBlur={onBlur}
            />
          )}
          name="publisher"
        />
      </View>

      {/* Published Date input */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Date de publication</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Ex: 2023 ou 2023-05-15"
              placeholderTextColor={theme.textTertiary}
              value={value}
              onChangeText={onChange}
              editable={!loading}
              onBlur={onBlur}
            />
          )}
          name="publishedDate"
        />
      </View>

      {/* Page Count input */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nombre de pages</Text>
        <Controller
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Ex: 350"
              placeholderTextColor={theme.textTertiary}
              value={value ? String(value) : ''}
              onChangeText={(text) => {
                const num = parseInt(text, 10);
                if (!isNaN(num) && num > 0) {
                  onChange(num);
                } else if (text === '') {
                  onChange(undefined);
                }
              }}
              editable={!loading}
              keyboardType="numeric"
              onBlur={onBlur}
            />
          )}
          name="pageCount"
        />
      </View>

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitButtonText}>Ajouter le livre</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    form: {
      gap: 20,
    },
    inputGroup: {
      gap: 8,
    },
    selectRow: {
      flexDirection: 'row',
      gap: 8,
      flexWrap: 'wrap',
    },
    selectOption: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    selectOptionActive: {
      borderColor: theme.primary,
      backgroundColor: theme.primary + '20',
    },
    selectText: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '600',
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
  });
