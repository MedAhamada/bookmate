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
  Image,
  FlatList,
  StyleProp,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import {
  findBooksBySecretCode,
  findProfileBySecretCode,
  createLoanRequest,
} from '@/lib/api';
import { Book, Profile } from '@/types/database';
import { ArrowLeft, Search, BookOpen, Send, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import CustomAlert from '@/components/ui/CustomAlert';
import { useAlert } from '@/hooks/useAlert';

export default function AddLoanRequestScreen() {
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: StyleProp<any> = createStyles(theme);
  const router = useRouter();
  const { alertProps, showAlert } = useAlert();

  // Step 1: search by secret code
  const [secretCode, setSecretCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [ownerProfile, setOwnerProfile] = useState<{
    user_id: string;
    first_name: string;
    last_name: string;
    avatar_url: string;
  } | null>(null);
  const [availableBooks, setAvailableBooks] = useState<Book[]>([]);
  const [searchDone, setSearchDone] = useState(false);

  // Step 2: select book and send request
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSearch = async () => {
    const code = secretCode.trim().toUpperCase();
    if (!code || code.length < 3) {
      showAlert({
        title: 'Erreur',
        message:
          'Veuillez saisir un code secret valide (au moins 3 caractères)',
      });
      return;
    }

    setSearching(true);
    setOwnerProfile(null);
    setAvailableBooks([]);
    setSelectedBookId(null);
    setSearchDone(false);

    try {
      // Fetch profile and books sequentially to avoid Promise.all type issues
      const profileResult = await findProfileBySecretCode(code);
      // const booksRes = await findBooksBySecretCode(code);

      if (profileResult.error) throw profileResult.error;
      const profile = profileResult.data?.profile;
      const books = profileResult.data?.books;

      if (!profile) {
        showAlert({
          title: 'Introuvable',
          message: 'Aucun utilisateur trouvé avec ce code secret.',
        });
        setSearchDone(true);
        return;
      }

      // Prevent requesting from yourself
      if (profile.user_id === user?.id) {
        showAlert({
          title: 'Erreur',
          message: 'Vous ne pouvez pas demander un prêt à vous-même.',
        });
        setSearchDone(true);
        return;
      }

      setOwnerProfile(profile);
      setAvailableBooks((books as Book[]) || []);
      setSearchDone(true);
    } catch (error: any) {
      showAlert({
        title: 'Erreur',
        message:
          error.message || 'Une erreur est survenue lors de la recherche',
      });
      setSearchDone(true);
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async () => {
    if (!selectedBookId || !ownerProfile) return;

    setSending(true);
    try {
      const { error } = await createLoanRequest({
        owner_id: ownerProfile.user_id,
        book_id: selectedBookId,
        message: message.trim() || undefined,
      });

      if (error) {
        // Check for unique constraint violation (duplicate pending request)
        if ((error as any)?.code === '23505') {
          showAlert({
            title: 'Demande existante',
            message: 'Vous avez déjà une demande en attente pour ce livre.',
          });
          return;
        }
        throw error;
      }

      showAlert({
        title: 'Succès',
        message: 'Votre demande de prêt a été envoyée !',
        buttons: [{ text: 'OK', onPress: () => router.back() }],
      });
    } catch (error: any) {
      showAlert({
        title: 'Erreur',
        message: error.message || 'Une erreur est survenue',
      });
    } finally {
      setSending(false);
    }
  };

  const ownerName = ownerProfile
    ? [ownerProfile.first_name, ownerProfile.last_name]
        .filter(Boolean)
        .join(' ') || 'Utilisateur'
    : '';

  const renderBookItem = ({ item }: { item: Book }) => {
    const isSelected = selectedBookId === item.id;
    return (
      <TouchableOpacity
        style={[styles.bookItem, isSelected && styles.bookItemSelected]}
        onPress={() => setSelectedBookId(item.id)}
        disabled={sending}
      >
        {item.cover_image_url ? (
          <Image
            source={{ uri: item.cover_image_url }}
            style={styles.bookCover}
          />
        ) : (
          <View style={styles.bookCoverPlaceholder}>
            <BookOpen size={24} color={theme.textTertiary} />
          </View>
        )}
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>
            {item.authors}
          </Text>
          {item.genre && (
            <Text style={styles.bookGenre} numberOfLines={1}>
              {item.genre}
            </Text>
          )}
        </View>
        {isSelected && (
          <View style={styles.selectedIndicator}>
            <Text style={styles.selectedText}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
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
              colors={[theme.warning, '#D97706', theme.warning + 'AA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              disabled={sending}
            >
              <ArrowLeft size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.heroIconWrapper}>
              <Send size={40} color="rgba(255,255,255,0.9)" />
            </View>
            <Text style={styles.heroTitle}>Demander un prêt</Text>
            <Text style={styles.heroSubtitle}>
              Trouvez un utilisateur via son code secret
            </Text>
          </View>

          <View style={styles.formContent}>
            {/* Step 1: Search by secret code */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>1. Trouver un utilisateur</Text>
              <Text style={styles.sectionSubtitle}>
                Entrez le code secret de l'utilisateur pour voir ses livres
                disponibles
              </Text>
              <View style={styles.searchRow}>
                <TextInput
                  style={[styles.input, styles.searchInput]}
                  placeholder="Code secret (ex: AB12C)"
                  placeholderTextColor={theme.textTertiary}
                  value={secretCode}
                  onChangeText={setSecretCode}
                  autoCapitalize="characters"
                  maxLength={10}
                  editable={!searching && !sending}
                />
                <TouchableOpacity
                  style={[
                    styles.searchButton,
                    searching && styles.searchButtonDisabled,
                  ]}
                  onPress={handleSearch}
                  disabled={searching || sending || !secretCode.trim()}
                >
                  {searching ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Search size={20} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Owner profile card */}
            {ownerProfile && (
              <View style={styles.ownerCard}>
                <View style={styles.ownerInfo}>
                  {ownerProfile.avatar_url ? (
                    <Image
                      source={{ uri: ownerProfile.avatar_url }}
                      style={styles.ownerAvatar}
                    />
                  ) : (
                    <View style={styles.ownerAvatarPlaceholder}>
                      <User size={24} color={theme.textTertiary} />
                    </View>
                  )}
                  <View>
                    <Text style={styles.ownerName}>{ownerName}</Text>
                    <Text style={styles.ownerBooksCount}>
                      {availableBooks.length} livre
                      {availableBooks.length !== 1 ? 's' : ''} disponible
                      {availableBooks.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Step 2: Select a book */}
            {searchDone && ownerProfile && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>2. Choisir un livre</Text>
                {availableBooks.length === 0 ? (
                  <View style={styles.emptyState}>
                    <BookOpen size={40} color={theme.textTertiary} />
                    <Text style={styles.emptyText}>
                      Aucun livre disponible chez cet utilisateur
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    data={availableBooks}
                    renderItem={renderBookItem}
                    keyExtractor={(item) => item.id}
                    scrollEnabled={false}
                    contentContainerStyle={styles.booksList}
                  />
                )}
              </View>
            )}

            {/* Step 3: Message + submit */}
            {selectedBookId && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>3. Envoyer la demande</Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Message (optionnel)</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Ajoutez un message pour le propriétaire..."
                    placeholderTextColor={theme.textTertiary}
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    editable={!sending}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    sending && styles.submitButtonDisabled,
                  ]}
                  onPress={handleSendRequest}
                  disabled={sending}
                >
                  {sending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <View style={styles.submitContent}>
                      <Send size={18} color="#FFFFFF" />
                      <Text style={styles.submitButtonText}>
                        Envoyer la demande
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}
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
    formContent: {
      paddingHorizontal: 20,
      paddingTop: 24,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.text,
      marginBottom: 4,
    },
    sectionSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
      marginBottom: 12,
    },
    searchRow: {
      flexDirection: 'row',
      gap: 10,
    },
    searchInput: {
      flex: 1,
    },
    searchButton: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: theme.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchButtonDisabled: {
      opacity: 0.6,
    },
    ownerCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: theme.border,
    },
    ownerInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    ownerAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
    },
    ownerAvatarPlaceholder: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    ownerName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
    },
    ownerBooksCount: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 2,
    },
    booksList: {
      gap: 10,
    },
    bookItem: {
      flexDirection: 'row',
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
      gap: 12,
    },
    bookItemSelected: {
      borderColor: theme.primary,
      borderWidth: 2,
      backgroundColor: theme.primary + '08',
    },
    bookCover: {
      width: 50,
      height: 70,
      borderRadius: 6,
    },
    bookCoverPlaceholder: {
      width: 50,
      height: 70,
      borderRadius: 6,
      backgroundColor: theme.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    bookInfo: {
      flex: 1,
      gap: 2,
    },
    bookTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.text,
    },
    bookAuthor: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    bookGenre: {
      fontSize: 12,
      color: theme.textTertiary,
    },
    selectedIndicator: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    selectedText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    },
    inputGroup: {
      gap: 8,
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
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
    textArea: {
      height: 80,
      paddingTop: 12,
      paddingBottom: 12,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 32,
      gap: 12,
    },
    emptyText: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
    },
    submitButton: {
      height: 48,
      backgroundColor: theme.primary,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });
