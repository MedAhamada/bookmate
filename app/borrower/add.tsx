import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { createBorrower } from '@/lib/api';
import { BorrowerFormData } from '@/types/database';
import { ArrowLeft, Users } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import BorrowerForm from '@/components/BorrowerForm';
import CustomAlert from '@/components/ui/CustomAlert';
import { useAlert } from '@/hooks/useAlert';

export default function AddBorrowerScreen() {
  const { user, colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useAlert();

  const handleSubmit = async (data: BorrowerFormData) => {
    setLoading(true);
    try {
      const { error } = await createBorrower({
        user_id: user!.id,
        name: data.name.trim(),
        email: data.email?.trim() || null,
        phone: data.phone?.trim() || null,
      } as any);

      if (error) throw error;

      showAlert({
        title: 'Succès',
        message: "L'emprunteur a été ajouté",
        buttons: [{ text: 'OK', onPress: () => router.back() }],
      });
    } catch (error: any) {
      showAlert({
        title: 'Erreur',
        message: error.message || 'Une erreur est survenue',
      });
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
          {/* ── Hero ── */}
          <View style={styles.hero}>
            <LinearGradient
              colors={[theme.secondary, '#059669', theme.secondary + 'AA']}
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
              <Users size={40} color="rgba(255,255,255,0.9)" />
            </View>
            <Text style={styles.heroTitle as any}>Nouvel emprunteur</Text>
            <Text style={styles.heroSubtitle as any}>
              Saisissez les coordonnées ou importez un contact
            </Text>
          </View>

          {/* ── Form ── */}
          <BorrowerForm
            theme={theme}
            loading={loading}
            onSubmit={handleSubmit}
          />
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
  });
