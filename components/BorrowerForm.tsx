import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import {
  User,
  Mail,
  Phone,
  ContactRound,
  X,
  Search,
  ChevronRight,
} from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import { BorrowerFormData } from '@/types/database';
import CustomAlert from '@/components/ui/CustomAlert';
import { useAlert } from '@/hooks/useAlert';

// ── Types ────────────────────────────────────────────────────────────────
interface ContactItem {
  id: string;
  name: string;
  phone?: string;
  email?: string;
}

interface BorrowerFormProps {
  theme: Theme;
  loading: boolean;
  onSubmit: (data: BorrowerFormData) => void;
  submitLabel?: string;
}

// ── Section card ─────────────────────────────────────────────────────────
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
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      <View style={sectionStyles.sectionHeader}>
        <View
          style={[
            sectionStyles.iconBg,
            { backgroundColor: theme.secondary + '18' },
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
    fontWeight: '700' as const,
    letterSpacing: 0.1,
  },
  sectionBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
});

// ── Main component ────────────────────────────────────────────────────────
export default function BorrowerForm({
  theme,
  loading,
  onSubmit,
  submitLabel = "Ajouter l'emprunteur",
}: BorrowerFormProps) {
  const styles = createStyles(theme);
  const { alertProps, showAlert } = useAlert();

  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BorrowerFormData>({
    defaultValues: { name: '', email: '', phone: '' },
  } as any);

  // ── Contacts ────────────────────────────────────────────────────────────
  const openContactPicker = async () => {
    if (Platform.OS === 'web') return;
    setContactsLoading(true);
    setContactModalVisible(true);
    try {
      const Contacts = await import('expo-contacts');
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') {
        setContactModalVisible(false);
        showAlert({
          title: 'Permission refusée',
          message:
            "L'accès aux contacts est nécessaire pour utiliser cette fonctionnalité.",
        });
        return;
      }
      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Emails,
        ],
        sort: Contacts.SortTypes.FirstName,
      } as any);
      const formatted: ContactItem[] = (data as any[])
        .filter((c: any) => c.name && c.name.trim().length > 0)
        .map((c: any) => ({
          id: c.id ?? Math.random().toString(),
          name: c.name as string,
          phone: c.phoneNumbers?.[0]?.number ?? undefined,
          email: c.emails?.[0]?.email ?? undefined,
        }));
      setContacts(formatted);
    } catch (_e) {
      setContactModalVisible(false);
      showAlert({
        title: 'Erreur',
        message: 'Impossible de charger les contacts.',
      });
    } finally {
      setContactsLoading(false);
    }
  };

  const selectContact = (contact: ContactItem) => {
    (setValue as any)('name', contact.name);
    if (contact.phone) (setValue as any)('phone', contact.phone);
    if (contact.email) (setValue as any)('email', contact.email);
    setContactModalVisible(false);
    setSearchQuery('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const closeContactModal = () => {
    setContactModalVisible(false);
    setSearchQuery('');
  };

  const filteredContacts = searchQuery
    ? contacts.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.phone?.includes(searchQuery) ||
          c.email?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : contacts;

  const handleFormSubmit = (data: BorrowerFormData) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSubmit(data);
  };

  return (
    <View style={styles.root}>
      {/* ── Import contact card ── */}
      {Platform.OS !== 'web' && (
        <TouchableOpacity
          style={[
            styles.importCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
          onPress={openContactPicker}
          activeOpacity={0.85}
          disabled={loading}
        >
          <View
            style={[
              styles.importIconBg,
              { backgroundColor: theme.secondary + '18' },
            ]}
          >
            <ContactRound size={24} color={theme.secondary} />
          </View>
          <View style={styles.importCardText}>
            <Text
              style={[styles.importCardTitle, { color: theme.text }] as any}
            >
              Importer un contact
            </Text>
            <Text
              style={
                [
                  styles.importCardSubtitle,
                  { color: theme.textTertiary },
                ] as any
              }
            >
              Pré-remplir depuis le répertoire
            </Text>
          </View>
          <ChevronRight size={18} color={theme.textTertiary} />
        </TouchableOpacity>
      )}

      {/* ── Section Identité ── */}
      <SectionCard
        title="Identité"
        icon={<User size={18} color={theme.secondary} />}
        theme={theme}
      >
        {/* Nom */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.text }] as any}>
            Nom complet <Text style={{ color: theme.error } as any}>*</Text>
          </Text>
          <Controller
            control={control as any}
            name="name"
            rules={{ required: 'Le nom est requis' } as any}
            render={({ field: { onChange, onBlur, value } }: any) => (
              <>
                <View
                  style={[
                    styles.inputWrapper,
                    { borderColor: errors.name ? theme.error : theme.border },
                  ]}
                >
                  <User size={16} color={theme.textTertiary} />
                  <TextInput
                    style={[styles.input, { color: theme.text }] as any}
                    placeholder="Nom et prénom"
                    placeholderTextColor={theme.textTertiary}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!loading}
                    autoCapitalize="words"
                  />
                </View>
                {errors.name && (
                  <Text
                    style={[styles.errorText, { color: theme.error }] as any}
                  >
                    {(errors.name as any).message}
                  </Text>
                )}
              </>
            )}
          />
        </View>

        {/* Email */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.text }] as any}>
            Email (optionnel)
          </Text>
          <Controller
            control={control as any}
            name="email"
            render={({ field: { onChange, onBlur, value } }: any) => (
              <View
                style={[styles.inputWrapper, { borderColor: theme.border }]}
              >
                <Mail size={16} color={theme.textTertiary} />
                <TextInput
                  style={[styles.input, { color: theme.text }] as any}
                  placeholder="exemple@email.com"
                  placeholderTextColor={theme.textTertiary}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  editable={!loading}
                />
              </View>
            )}
          />
        </View>

        {/* Téléphone */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.text }] as any}>
            Téléphone (optionnel)
          </Text>
          <Controller
            control={control as any}
            name="phone"
            render={({ field: { onChange, onBlur, value } }: any) => (
              <View
                style={[styles.inputWrapper, { borderColor: theme.border }]}
              >
                <Phone size={16} color={theme.textTertiary} />
                <TextInput
                  style={[styles.input, { color: theme.text }] as any}
                  placeholder="+33 6 12 34 56 78"
                  placeholderTextColor={theme.textTertiary}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </View>
            )}
          />
        </View>
      </SectionCard>

      {/* ── Submit ── */}
      <TouchableOpacity
        onPress={handleSubmit(handleFormSubmit)}
        disabled={loading}
        activeOpacity={0.85}
        style={styles.submitWrapper}
      >
        <LinearGradient
          colors={[theme.secondary, theme.secondary + 'CC']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.submitButton, loading && { opacity: 0.6 }]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText as any}>{submitLabel}</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      {/* ── Contact picker modal ── */}
      <Modal
        visible={contactModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeContactModal}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { backgroundColor: theme.background }]}
          >
            <View
              style={[styles.modalHandle, { backgroundColor: theme.border }]}
            />

            <View
              style={[styles.modalHeader, { borderBottomColor: theme.border }]}
            >
              <Text style={[styles.modalTitle, { color: theme.text }] as any}>
                Choisir un contact
              </Text>
              <TouchableOpacity
                onPress={closeContactModal}
                style={[
                  styles.modalCloseBtn,
                  { backgroundColor: theme.surface },
                ]}
              >
                <X size={22} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.searchContainer,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Search size={16} color={theme.textTertiary} />
              <TextInput
                style={[styles.searchInput, { color: theme.text }] as any}
                placeholder="Rechercher..."
                placeholderTextColor={theme.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus={!contactsLoading}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <X size={16} color={theme.textTertiary} />
                </TouchableOpacity>
              )}
            </View>

            {contactsLoading ? (
              <View style={styles.contactsLoading}>
                <ActivityIndicator size="large" color={theme.secondary} />
                <Text
                  style={
                    [
                      styles.contactsInfoText,
                      { color: theme.textSecondary },
                    ] as any
                  }
                >
                  Chargement des contacts…
                </Text>
              </View>
            ) : filteredContacts.length === 0 ? (
              <View style={styles.contactsEmpty}>
                <ContactRound size={40} color={theme.textTertiary} />
                <Text
                  style={
                    [
                      styles.contactsInfoText,
                      { color: theme.textSecondary },
                    ] as any
                  }
                >
                  {searchQuery
                    ? 'Aucun contact trouvé'
                    : 'Aucun contact disponible'}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredContacts}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                style={styles.contactsList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.contactItem,
                      { borderBottomColor: theme.border },
                    ]}
                    onPress={() => selectContact(item)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.contactAvatar,
                        { backgroundColor: theme.secondary + '20' },
                      ]}
                    >
                      <Text
                        style={
                          [
                            styles.contactAvatarText,
                            { color: theme.secondary },
                          ] as any
                        }
                      >
                        {item.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.contactInfo}>
                      <Text
                        style={
                          [styles.contactName, { color: theme.text }] as any
                        }
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      {(item.phone || item.email) && (
                        <Text
                          style={
                            [
                              styles.contactSub,
                              { color: theme.textSecondary },
                            ] as any
                          }
                          numberOfLines={1}
                        >
                          {item.phone ?? item.email}
                        </Text>
                      )}
                    </View>
                    <ChevronRight size={16} color={theme.textTertiary} />
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>
      <CustomAlert {...alertProps} theme={theme} />
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────
const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 40,
      gap: 16,
    },
    importCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      borderWidth: 1,
      borderRadius: 16,
      paddingVertical: 16,
      paddingHorizontal: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 2,
    },
    importIconBg: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    importCardText: {
      flex: 1,
    },
    importCardTitle: {
      fontSize: 15,
      fontWeight: '700' as const,
    },
    importCardSubtitle: {
      fontSize: 12,
      marginTop: 2,
    },
    fieldGroup: {
      gap: 6,
    },
    label: {
      fontSize: 13,
      fontWeight: '600' as const,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 48,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 12,
      backgroundColor: theme.surface,
      gap: 10,
    },
    input: {
      flex: 1,
      fontSize: 15,
    },
    errorText: {
      fontSize: 12,
      marginTop: 2,
    },
    submitWrapper: {
      marginTop: 4,
    },
    submitButton: {
      height: 52,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700' as const,
      letterSpacing: 0.2,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      height: '85%',
      paddingTop: 8,
    },
    modalHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: 8,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700' as const,
    },
    modalCloseBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      margin: 16,
      marginBottom: 8,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      height: 46,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
    },
    contactsList: {
      flex: 1,
    },
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 12,
      gap: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    contactAvatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      justifyContent: 'center',
      alignItems: 'center',
    },
    contactAvatarText: {
      fontSize: 17,
      fontWeight: '700' as const,
    },
    contactInfo: {
      flex: 1,
    },
    contactName: {
      fontSize: 15,
      fontWeight: '600' as const,
    },
    contactSub: {
      fontSize: 13,
      marginTop: 2,
    },
    contactsLoading: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 16,
    },
    contactsInfoText: {
      fontSize: 14,
    },
    contactsEmpty: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 12,
      paddingBottom: 60,
    },
  });
