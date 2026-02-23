import {
  ActivityIndicator,
  Image,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
  TextStyle,
  ViewStyle,
  ImageStyle,
} from 'react-native';
import React, { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Theme } from '@/constants/theme';
import { BookFormData, BookLanguage, BookCondition } from '@/types/database';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import {
  BookOpen,
  Tag,
  Link,
  ChevronDown,
  ChevronUp,
  Hash,
  Calendar,
  BookMarked,
  Building2,
  AlignLeft,
  Plus,
} from 'lucide-react-native';
import CoverUrlModal from '@/components/CoverUrlModal';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface BookFormProps {
  theme: Theme;
  formData: BookFormData;
  loading: boolean;
  onSubmit: (data: BookFormData) => void;
  onCoverChange?: (url: string) => void;
  submitLabel?: string;
}

// ── Section card wrapper ────────────────────────────────────────────────
function SectionCard({
  title,
  icon,
  children,
  theme,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  theme: Theme;
}) {
  return (
    <View
      style={[
        sectionStyles.card,
        { backgroundColor: theme.card, borderColor: theme.border } as ViewStyle,
      ]}
    >
      <View style={sectionStyles.sectionHeader}>
        <View
          style={[
            sectionStyles.iconBg,
            { backgroundColor: theme.primary + '18' } as ViewStyle,
          ]}
        >
          {icon}
        </View>
        <Text
          style={[sectionStyles.sectionTitle, { color: theme.text }] as any}
        >
          {title}
        </Text>
      </View>
      <View style={sectionStyles.sectionBody}>{children}</View>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  iconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700' as TextStyle['fontWeight'],
    letterSpacing: 0.1,
  },
  sectionBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
});

// ── Language options ────────────────────────────────────────────────────
const LANGUAGE_OPTIONS: { key: BookLanguage; label: string; flag: string }[] = [
  { key: 'fr', label: 'Français', flag: '🇫🇷' },
  { key: 'en', label: 'English', flag: '🇬🇧' },
  { key: 'ar', label: 'العربية', flag: '🇸🇦' },
];

const CONDITION_OPTIONS: { key: BookCondition; label: string }[] = [
  { key: 'new', label: 'Neuf' },
  { key: 'very_good', label: 'Très bon' },
  { key: 'good', label: 'Bon' },
  { key: 'poor', label: 'Mauvais' },
];

// ── Main component ──────────────────────────────────────────────────────
export default function BookForm({
  theme,
  formData,
  loading,
  onSubmit,
  onCoverChange,
  submitLabel = 'Ajouter le livre',
}: BookFormProps) {
  const styles = createStyles(theme);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [coverModalVisible, setCoverModalVisible] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BookFormData>({ defaultValues: formData });

  const watchedCover = watch('cover_image_url');

  // typed control for Controller
  const ctrl = control as any;

  const toggleAdvanced = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAdvancedOpen((v) => !v);
  };

  const handleCoverSave = (url: string) => {
    setValue('cover_image_url', url);
    onCoverChange?.(url);
  };

  const handleFormSubmit: SubmitHandler<BookFormData> = (data) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSubmit(data);
  };

  return (
    <View style={styles.root}>
      {/* ── Section : Informations ── */}
      <SectionCard
        title="Informations"
        icon={<BookOpen size={18} color={theme.primary} />}
        theme={theme}
      >
        {/* Titre */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label as TextStyle}>
            Titre <Text style={styles.required as TextStyle}>*</Text>
          </Text>
          <Controller
            control={ctrl}
            name="title"
            rules={{ required: 'Le titre est requis' } as any}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  style={
                    [styles.input, errors.title && styles.inputError] as any
                  }
                  placeholder="Le titre du livre"
                  placeholderTextColor={theme.textTertiary}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  editable={!loading}
                />
                {errors.title && (
                  <Text style={styles.errorText as TextStyle}>
                    {errors.title.message as string}
                  </Text>
                )}
              </>
            )}
          />
        </View>

        {/* Auteurs */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label as TextStyle}>
            Auteur(s) <Text style={styles.required as TextStyle}>*</Text>
          </Text>
          <Controller
            control={ctrl}
            name="authors"
            rules={{ required: "L'auteur est requis" } as any}
            render={({ field: { onChange, onBlur, value } }) => (
              <>
                <TextInput
                  style={
                    [styles.input, errors.authors && styles.inputError] as any
                  }
                  placeholder="Nom de l'auteur"
                  placeholderTextColor={theme.textTertiary}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  editable={!loading}
                />
                {errors.authors && (
                  <Text style={styles.errorText as TextStyle}>
                    {errors.authors.message as string}
                  </Text>
                )}
              </>
            )}
          />
        </View>
      </SectionCard>

      {/* ── Section : Classification ── */}
      <SectionCard
        title="Classification"
        icon={<Tag size={18} color={theme.primary} />}
        theme={theme}
      >
        {/* Genre */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label as TextStyle}>Genre / Catégorie</Text>
          <Controller
            control={ctrl}
            name="genre"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input as TextStyle}
                placeholder="Ex: Science-fiction, Histoire…"
                placeholderTextColor={theme.textTertiary}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!loading}
              />
            )}
          />
        </View>

        {/* Langue */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label as TextStyle}>Langue</Text>
          <Controller
            control={ctrl}
            name="language"
            render={({ field: { onChange, value } }) => (
              <View style={styles.chipRow}>
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = value === opt.key;
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={
                        [
                          styles.chip,
                          active
                            ? {
                                backgroundColor: theme.primary + '22',
                                borderColor: theme.primary,
                              }
                            : {
                                backgroundColor: theme.surface,
                                borderColor: theme.border,
                              },
                        ] as ViewStyle[]
                      }
                      onPress={() => onChange(opt.key)}
                      activeOpacity={0.75}
                    >
                      <Text style={styles.chipFlag as TextStyle}>
                        {opt.flag}
                      </Text>
                      <Text
                        style={
                          [
                            styles.chipLabel,
                            {
                              color: active
                                ? theme.primary
                                : theme.textSecondary,
                              fontWeight: active ? '700' : '500',
                            },
                          ] as TextStyle[]
                        }
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* État */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label as TextStyle}>État</Text>
          <Controller
            control={ctrl}
            name="condition"
            render={({ field: { onChange, value } }) => (
              <View style={styles.chipRow}>
                {CONDITION_OPTIONS.map((opt) => {
                  const active = value === opt.key;
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={
                        [
                          styles.chip,
                          active
                            ? {
                                backgroundColor: theme.primary + '22',
                                borderColor: theme.primary,
                              }
                            : {
                                backgroundColor: theme.surface,
                                borderColor: theme.border,
                              },
                        ] as ViewStyle[]
                      }
                      onPress={() => onChange(opt.key)}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={
                          [
                            styles.chipLabel,
                            {
                              color: active
                                ? theme.primary
                                : theme.textSecondary,
                              fontWeight: active ? '700' : '500',
                            },
                          ] as TextStyle[]
                        }
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* Exemplaires */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label as TextStyle}>Nombre d'exemplaires</Text>
          <Controller
            control={ctrl}
            name="copies"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input as TextStyle}
                placeholder="1"
                placeholderTextColor={theme.textTertiary}
                value={value ? String(value) : ''}
                onChangeText={(text) => {
                  const num = parseInt(text, 10);
                  onChange(
                    !isNaN(num) && num > 0
                      ? num
                      : text === ''
                        ? undefined
                        : value,
                  );
                }}
                onBlur={onBlur}
                editable={!loading}
                keyboardType="numeric"
              />
            )}
          />
        </View>
      </SectionCard>

      {/* ── Section : Couverture ── */}
      <SectionCard
        title="Couverture"
        icon={<Link size={18} color={theme.primary} />}
        theme={theme}
      >
        <View style={styles.coverRow}>
          {watchedCover ? (
            <Image
              source={{ uri: watchedCover }}
              style={styles.coverThumb as ImageStyle}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[styles.coverThumb, styles.coverThumbEmpty] as ViewStyle[]}
            >
              <BookOpen size={24} color={theme.textTertiary} />
            </View>
          )}
          <View style={styles.coverActions}>
            <Text style={styles.coverHint as TextStyle}>
              {watchedCover ? 'Couverture définie' : 'Aucune couverture'}
            </Text>
            <TouchableOpacity
              style={
                [
                  styles.coverButton,
                  { borderColor: theme.primary },
                ] as ViewStyle[]
              }
              onPress={() => setCoverModalVisible(true)}
              activeOpacity={0.8}
            >
              <Link size={15} color={theme.primary} />
              <Text
                style={
                  [
                    styles.coverButtonText,
                    { color: theme.primary },
                  ] as TextStyle[]
                }
              >
                {watchedCover ? "Changer l'URL" : 'Définir via URL'}
              </Text>
            </TouchableOpacity>
            {watchedCover ? (
              <TouchableOpacity
                style={
                  [
                    styles.coverButton,
                    { borderColor: theme.error },
                  ] as ViewStyle[]
                }
                onPress={() => {
                  setValue('cover_image_url', '');
                  onCoverChange?.('');
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={
                    [
                      styles.coverButtonText,
                      { color: theme.error },
                    ] as TextStyle[]
                  }
                >
                  Supprimer
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </SectionCard>

      {/* ── Accordion : Détails avancés ── */}
      <View
        style={
          [
            styles.accordionCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ] as ViewStyle[]
        }
      >
        <TouchableOpacity
          style={styles.accordionHeader}
          onPress={toggleAdvanced}
          activeOpacity={0.75}
        >
          <View style={styles.accordionHeaderLeft}>
            <View
              style={
                [
                  styles.accordionIconBg,
                  { backgroundColor: theme.primary + '18' },
                ] as ViewStyle[]
              }
            >
              <BookMarked size={18} color={theme.primary} />
            </View>
            <Text
              style={
                [styles.accordionTitle, { color: theme.text }] as TextStyle[]
              }
            >
              Détails avancés
            </Text>
            {!advancedOpen && (
              <View
                style={
                  [
                    styles.accordionBadge,
                    { backgroundColor: theme.surface },
                  ] as ViewStyle[]
                }
              >
                <Text
                  style={
                    [
                      styles.accordionBadgeText,
                      { color: theme.textTertiary },
                    ] as TextStyle[]
                  }
                >
                  Optionnel
                </Text>
              </View>
            )}
          </View>
          {advancedOpen ? (
            <ChevronUp size={20} color={theme.textTertiary} />
          ) : (
            <ChevronDown size={20} color={theme.textTertiary} />
          )}
        </TouchableOpacity>

        {advancedOpen && (
          <View style={styles.accordionBody}>
            {/* ISBN */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Hash size={13} color={theme.textTertiary} />
                <Text style={styles.label as TextStyle}>ISBN</Text>
              </View>
              <Controller
                control={ctrl}
                name="isbn"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input as TextStyle}
                    placeholder="978-3-16-148410-0"
                    placeholderTextColor={theme.textTertiary}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!loading}
                    autoCapitalize="none"
                  />
                )}
              />
            </View>

            {/* Éditeur */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Building2 size={13} color={theme.textTertiary} />
                <Text style={styles.label as TextStyle}>Éditeur</Text>
              </View>
              <Controller
                control={ctrl}
                name="publisher"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input as TextStyle}
                    placeholder="Ex: Gallimard, Hachette…"
                    placeholderTextColor={theme.textTertiary}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!loading}
                  />
                )}
              />
            </View>

            {/* Date de publication + Nb pages (côte à côte) */}
            <View style={styles.row2cols}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <View style={styles.labelRow}>
                  <Calendar size={13} color={theme.textTertiary} />
                  <Text style={styles.label as TextStyle}>Publication</Text>
                </View>
                <Controller
                  control={ctrl}
                  name="publishedDate"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.input as TextStyle}
                      placeholder="2023"
                      placeholderTextColor={theme.textTertiary}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      editable={!loading}
                    />
                  )}
                />
              </View>

              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <View style={styles.labelRow}>
                  <BookOpen size={13} color={theme.textTertiary} />
                  <Text style={styles.label as TextStyle}>Pages</Text>
                </View>
                <Controller
                  control={ctrl}
                  name="pageCount"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.input as TextStyle}
                      placeholder="350"
                      placeholderTextColor={theme.textTertiary}
                      value={value ? String(value) : ''}
                      onChangeText={(text) => {
                        const num = parseInt(text, 10);
                        onChange(
                          !isNaN(num) && num > 0
                            ? num
                            : text === ''
                              ? undefined
                              : value,
                        );
                      }}
                      onBlur={onBlur}
                      editable={!loading}
                      keyboardType="numeric"
                    />
                  )}
                />
              </View>
            </View>

            {/* Description */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <AlignLeft size={13} color={theme.textTertiary} />
                <Text style={styles.label as TextStyle}>Description</Text>
              </View>
              <Controller
                control={ctrl}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, styles.textArea] as any}
                    placeholder="Une brève description du livre…"
                    placeholderTextColor={theme.textTertiary}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!loading}
                    multiline
                    textAlignVertical="top"
                  />
                )}
              />
            </View>
          </View>
        )}
      </View>

      {/* ── Submit button ── */}
      <TouchableOpacity
        style={
          [styles.submitWrapper, loading && { opacity: 0.65 }] as ViewStyle[]
        }
        onPress={handleSubmit(handleFormSubmit)}
        disabled={loading}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={[theme.primary, theme.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.submitGradient}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.submitText as TextStyle}>{submitLabel}</Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>

      {/* ── Cover URL modal ── */}
      <CoverUrlModal
        visible={coverModalVisible}
        onClose={() => setCoverModalVisible(false)}
        onSave={handleCoverSave}
        theme={theme}
      />
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      gap: 16,
      padding: 20,
    },
    // ── Fields ──
    fieldGroup: {
      gap: 6,
    },
    label: {
      fontSize: 13,
      fontWeight: '600' as TextStyle['fontWeight'],
      color: theme.textSecondary,
      letterSpacing: 0.2,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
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
      paddingHorizontal: 14,
      fontSize: 15,
      color: theme.text,
    },
    inputError: {
      borderColor: theme.error,
      borderWidth: 1.5,
    },
    textArea: {
      height: 110,
      paddingTop: 13,
      paddingBottom: 13,
    },
    errorText: {
      fontSize: 12,
      color: theme.error,
      marginTop: 2,
    },
    row2cols: {
      flexDirection: 'row',
      gap: 12,
    },
    // ── Chips ──
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingVertical: 8,
      paddingHorizontal: 13,
      borderRadius: 20,
      borderWidth: 1.5,
    },
    chipFlag: {
      fontSize: 14,
    },
    chipLabel: {
      fontSize: 13,
    },
    // ── Cover ──
    coverRow: {
      flexDirection: 'row',
      gap: 14,
      alignItems: 'center',
    },
    coverThumb: {
      width: 64,
      height: 90,
      borderRadius: 8,
      overflow: 'hidden',
    },
    coverThumbEmpty: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    coverActions: {
      flex: 1,
      gap: 8,
    },
    coverHint: {
      fontSize: 13,
      color: theme.textTertiary,
      fontStyle: 'italic' as TextStyle['fontStyle'],
    },
    coverButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      borderWidth: 1.5,
      borderRadius: 10,
      paddingVertical: 8,
      paddingHorizontal: 12,
      alignSelf: 'flex-start',
    },
    coverButtonText: {
      fontSize: 13,
      fontWeight: '600' as TextStyle['fontWeight'],
    },
    // ── Accordion ──
    accordionCard: {
      borderRadius: 16,
      borderWidth: 1,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 2,
    },
    accordionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    accordionHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    accordionIconBg: {
      width: 32,
      height: 32,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    accordionTitle: {
      fontSize: 15,
      fontWeight: '700' as TextStyle['fontWeight'],
      letterSpacing: 0.1,
    },
    accordionBadge: {
      marginLeft: 6,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 8,
    },
    accordionBadgeText: {
      fontSize: 11,
      fontWeight: '500' as TextStyle['fontWeight'],
    },
    accordionBody: {
      paddingHorizontal: 16,
      paddingBottom: 16,
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 14,
    },
    // ── Submit ──
    submitWrapper: {
      borderRadius: 16,
      overflow: 'hidden',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 8,
      elevation: 6,
      marginTop: 4,
    },
    submitGradient: {
      height: 56,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    submitText: {
      color: '#FFFFFF',
      fontSize: 17,
      fontWeight: '700' as TextStyle['fontWeight'],
      letterSpacing: 0.3,
    },
  });
