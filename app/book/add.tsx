import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  UIManager,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { createBook } from '@/lib/api';
import { BookFormData, BookLanguage } from '@/types/database';
import { ArrowLeft, Scan, Sparkles, BookOpen } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import BookForm from '@/components/BookForm';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function AddBookScreen() {
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: any = createStyles(theme);
  const router = useRouter();
  const {
    authors,
    cover,
    isbn,
    title,
    description,
    genre,
    language: lng,
    publisher,
    publication_date,
    page_count,
  } = useLocalSearchParams();

  const initialData: BookFormData = {
    title: (title as string) || '',
    authors: (authors as string) || '',
    isbn: (isbn as string) || '',
    genre: (genre as string) || '',
    cover_image_url: (cover as string) || '',
    description: (description as string) || '',
    language: (lng as BookLanguage) || 'fr',
    condition: 'good',
    copies: 1,
    publisher: (publisher as string) || '',
    publishedDate: (publication_date as string) || '',
    pageCount: page_count ? parseInt(page_count as string, 10) : undefined,
  };

  const [loading, setLoading] = useState(false);
  const [coverUrl, setCoverUrl] = useState<string>((cover as string) || '');

  const handleSubmit = async (data: BookFormData) => {
    setLoading(true);
    try {
      const { error } = await createBook({
        user_id: user!.id,
        title: data.title.trim(),
        authors: data.authors.trim(),
        isbn: data.isbn?.trim() || null,
        genre: data.genre?.trim() || null,
        cover_image_url: data.cover_image_url?.trim() || null,
        description: data.description?.trim() || null,
        status: 'available',
        language: data.language || 'fr',
        condition: data.condition || 'good',
        copies: typeof data.copies === 'number' ? data.copies : 1,
        page_count: data.pageCount,
        publisher: data.publisher?.trim() || null,
        publication_date: data.publishedDate?.trim() || null,
      } as any);

      if (error) throw error;

      Alert.alert('Succès', 'Le livre a été ajouté à votre bibliothèque', [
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
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Hero header ── */}
          <View style={styles.hero}>
            <LinearGradient
              colors={[theme.primary, theme.primaryLight, theme.primary + 'AA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {/* Back button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              disabled={loading}
            >
              <ArrowLeft size={22} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Cover preview */}
            <View style={styles.coverWrapper}>
              {coverUrl ? (
                <Image
                  source={{ uri: coverUrl }}
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.coverPlaceholder}>
                  <BookOpen size={40} color="rgba(255,255,255,0.6)" />
                </View>
              )}
            </View>

            <Text style={styles.heroTitle}>Ajouter un livre</Text>
            <Text style={styles.heroSubtitle}>
              Renseignez les informations ou scannez l'ISBN
            </Text>
          </View>

          {/* ── Scan cards ── */}
          <View style={styles.scanSection}>
            <TouchableOpacity
              style={styles.scanCard}
              onPress={() => router.push('/book/scan')}
              activeOpacity={0.85}
            >
              <View
                style={[
                  styles.scanIconBg,
                  { backgroundColor: theme.primary + '18' },
                ]}
              >
                <Scan size={26} color={theme.primary} />
              </View>
              <View style={styles.scanCardText}>
                <Text style={styles.scanCardTitle}>Scanner ISBN</Text>
                <Text style={styles.scanCardSubtitle}>
                  Remplissage automatique
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.scanCard}
              onPress={() => router.push('/book/smart-import')}
              activeOpacity={0.85}
            >
              <View
                style={[
                  styles.scanIconBg,
                  { backgroundColor: theme.secondary + '18' },
                ]}
              >
                <Sparkles size={26} color={theme.secondary} />
              </View>
              <View style={styles.scanCardText}>
                <Text style={styles.scanCardTitle}>Import intelligent</Text>
                <Text style={styles.scanCardSubtitle}>Photo de couverture</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* ── Form ── */}
          <BookForm
            theme={theme}
            formData={initialData}
            onSubmit={handleSubmit}
            loading={loading}
            onCoverChange={(url: string) => setCoverUrl(url)}
          />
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
      paddingBottom: 24,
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
    coverWrapper: {
      width: 90,
      height: 130,
      borderRadius: 10,
      overflow: 'hidden',
      marginBottom: 14,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 10,
    },
    coverImage: {
      width: '100%',
      height: '100%',
    },
    coverPlaceholder: {
      flex: 1,
      backgroundColor: 'rgba(255,255,255,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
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
    // ── Scan cards ──
    scanSection: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 4,
    },
    scanCard: {
      flex: 1,
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      paddingVertical: 18,
      paddingHorizontal: 10,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    scanIconBg: {
      width: 52,
      height: 52,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },
    scanCardText: {
      alignItems: 'center',
      gap: 3,
    },
    scanCardTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.text,
      textAlign: 'center',
    },
    scanCardSubtitle: {
      fontSize: 11,
      color: theme.textTertiary,
      textAlign: 'center',
    },
  });
