import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert, TextStyle, StyleProp
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme, Theme } from '@/constants/theme';
import {
  UserCircle,
  Mail,
  Moon,
  Sun,
  LogOut,
  BookOpen,
  Users,
  Calendar,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Edge } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const { user, signOut, colorScheme, toggleColorScheme, secretCode } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: Record<string, StyleProp<any>> = createStyles(theme);
  const router = useRouter();

  const handleSignOut = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleCopyCode = async () => {
    if (!secretCode) return;
    try {
      if (typeof navigator !== 'undefined' && (navigator as any).clipboard && (navigator as any).clipboard.writeText) {
        await (navigator as any).clipboard.writeText(secretCode);
      } else {
        const mod = await import('expo-clipboard');
        await mod.setStringAsync(secretCode);
      }
      Alert.alert('Copié', "Le code confidentiel a été copié dans le presse-papiers.");
    } catch (e) {
      Alert.alert('Erreur', "Impossible de copier le code sur cette plateforme.");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profil</Text>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <UserCircle size={80} color={theme.primary} />
          </View>
          <Text style={styles.userName}>Utilisateur</Text>
          <View style={styles.emailContainer}>
            <Mail size={16} color={theme.textSecondary} />
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Statistiques</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <BookOpen size={24} color={theme.primary} />
              <Text style={styles.statValue}>-</Text>
              <Text style={styles.statLabel}>Livres</Text>
            </View>
            <View style={styles.statCard}>
              <Calendar size={24} color={theme.secondary} />
              <Text style={styles.statValue}>-</Text>
              <Text style={styles.statLabel}>Prêts actifs</Text>
            </View>
            <View style={styles.statCard}>
              <Users size={24} color={theme.warning} />
              <Text style={styles.statValue}>-</Text>
              <Text style={styles.statLabel}>Emprunteurs</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle as StyleProp<TextStyle>}>Paramètres</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity
              style={styles.settingItem}
              onPress={toggleColorScheme}
            >
              <View style={styles.settingLeft}>
                {colorScheme === 'dark' ? (
                  <Moon size={20} color={theme.text} />
                ) : (
                  <Sun size={20} color={theme.text} />
                )}
                <Text style={styles.settingText}>
                  {colorScheme === 'dark' ? 'Mode sombre' : 'Mode clair'}
                </Text>
              </View>
              <Text style={styles.settingValue}>
                {colorScheme === 'dark' ? 'Activé' : 'Désactivé'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Secret code section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingText}>Code confidentiel</Text>
              </View>
              <View style={styles.rowAlignCenter}>
                <Text selectable={true} style={[styles.settingValue, { fontFamily: 'monospace', marginRight: 8 }]}>
                  {secretCode ?? '-'}
                </Text>
                <TouchableOpacity onPress={handleCopyCode} disabled={!secretCode}>
                  <Text style={[styles.link, { fontSize: 14 }]}>Copier</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.settingsCard}>
            <TouchableOpacity
              style={[styles.settingItem, styles.logoutItem]}
              onPress={handleSignOut}
            >
              <View style={styles.settingLeft}>
                <LogOut size={20} color={theme.error} />
                <Text style={[styles.settingText, styles.logoutText]}>
                  Se déconnecter
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Version 1.0.0</Text>
          <Text style={styles.footerText}>Bookmate</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.text,
    },
    profileSection: {
      alignItems: 'center',
      paddingVertical: 32,
      paddingHorizontal: 20,
    },
    avatarContainer: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    userName: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.text,
      marginBottom: 8,
    },
    emailContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    userEmail: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    section: {
      paddingHorizontal: 20,
      marginBottom: 24,
    },
    rowAlignCenter: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 12,
    },
    statsGrid: {
      flexDirection: 'row',
      gap: 12,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.text,
      marginTop: 8,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      textAlign: 'center',
    },
    settingsCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    settingItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    settingText: {
      fontSize: 16,
      color: theme.text,
    },
    settingValue: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    logoutItem: {
      borderTopWidth: 0,
    },
    logoutText: {
      color: theme.error,
    },
    footer: {
      alignItems: 'center',
      paddingVertical: 32,
      gap: 4,
    },
    footerText: {
      fontSize: 12,
      color: theme.textTertiary,
    },
    link: {
      fontSize: 14,
      color: theme.primary,
      fontWeight: '600',
    },
  });
