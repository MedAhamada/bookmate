import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { findBook, updateBook } from '@/lib/api';
import { BookFormData } from '@/types/database';
import { ArrowLeft, PenLine } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import BookForm from '@/components/BookForm';

export default function EditBookScreen() {
  const { id } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: any = createStyles(theme);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [formData, setFormData] = useState<BookFormData>({
    title: '',
    authors: '',
    isbn: '',
    genre: '',
    cover_image_url: '',
    description: '',
    // defaults for new fields
    language: 'fr',
    condition: 'good',
    copies: 1,
  });

  useEffect(() => {
    if (id) {
      fetchBook();
    }
  }, [id]);

  const fetchBook = async () => {
    try {
      const { data, error } = await findBook(id as string);

      if (error) throw error;

      if (data) {
        setFormData({
          title: data.title,
          authors: data.authors,
          isbn: data.isbn || '',
          genre: data.genre || '',
          cover_image_url: data.cover_image_url || '',
          description: data.description || '',
          language: data.language || 'fr',
          condition: data.condition || 'good',
          copies: typeof data.copies === 'number' ? data.copies : 1,
          publisher: (data as any).publisher || '',
          pageCount: (data as any).page_count || undefined,
          publishedDate: (data as any).published_date || '',
        });
      }
    } catch (error) {
      console.error('Error fetching book:', error);
      Alert.alert('Erreur', 'Impossible de charger le livre');
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (submittedData: BookFormData) => {
    setLoading(true);
    try {
      const { error } = await updateBook(
        id as string,
        {
          title: submittedData.title.trim(),
          authors: submittedData.authors.trim(),
          isbn: submittedData.isbn?.trim() || null,
          genre: submittedData.genre?.trim() || null,
          cover_image_url: submittedData.cover_image_url?.trim() || null,
          description: submittedData.description?.trim() || null,
          // new fields
          language: submittedData.language || 'fr',
          condition: submittedData.condition || 'good',
          copies:
            typeof submittedData.copies === 'number' ? submittedData.copies : 1,
          publisher: submittedData.publisher?.trim() || null,
          page_count: submittedData.pageCount,
          publication_date: submittedData.publishedDate?.trim() || null,
        } as any,
      );

      if (error) throw error;

      Alert.alert('Succès', 'Le livre a été modifié', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom'] as Edge[]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* ── Hero header ── */}
        <View style={styles.hero}>
          <LinearGradient
            colors={[theme.primary, theme.primaryLight, theme.primary + 'AA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            disabled={loading}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.heroIconWrapper}>
            <PenLine size={32} color="rgba(255,255,255,0.9)" />
          </View>
          <Text style={styles.heroTitle}>Modifier le livre</Text>
          <Text style={styles.heroSubtitle}>
            Mettez à jour les informations
          </Text>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {formData && (
            <BookForm
              theme={theme}
              formData={formData}
              loading={loading}
              onSubmit={handleSubmit}
              submitLabel="Enregistrer les modifications"
            />
          )}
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
    centerContent: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    // ── Hero ──
    hero: {
      height: 160,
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
    heroIconWrapper: {
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.18)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
    },
    heroTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: '#FFFFFF',
      letterSpacing: 0.3,
    },
    heroSubtitle: {
      fontSize: 13,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 3,
    },
    content: {
      flex: 1,
    },
    contentContainer: {
      paddingBottom: 40,
    },
  });
