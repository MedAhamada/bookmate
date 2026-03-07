import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextStyle,
  StyleProp,
  Image,
  RefreshControl,
  ActivityIndicator,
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
  Edit2,
  Zap,
  Camera,
  Eye,
  EyeOff,
} from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Edge } from 'react-native-safe-area-context';
import EditProfileModal from '@/components/EditProfileModal';
import CustomAlert from '@/components/ui/CustomAlert';
import { useAlert } from '@/hooks/useAlert';
import {
  fetchUserStats,
  pickAndUploadAvatar,
  updateProfile,
} from '@/lib/profileApi';
import { Profile } from '@/types/database';

export default function ProfileScreen() {
  const {
    user,
    signOut,
    colorScheme,
    toggleColorScheme,
    profile,
    refreshProfile,
  } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: Record<string, StyleProp<any>> = createStyles(theme);
  const router = useRouter();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const { alertProps, showAlert } = useAlert();
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [stats, setStats] = useState({
    booksCount: 0,
    activeLoansCount: 0,
    borrowersCount: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [showSecretCode, setShowSecretCode] = useState(false);

  // Load stats when user changes or component mounts
  useEffect(() => {
    loadStats();
    refreshProfile();
  }, [user]);

  // Reload stats when profile screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadStats();
      refreshProfile();
    }, [user]),
  );

  const loadStats = async () => {
    if (!user) {
      setStats({ booksCount: 0, activeLoansCount: 0, borrowersCount: 0 });
      setLoadingStats(false);
      return;
    }
    setLoadingStats(true);
    try {
      const data = await fetchUserStats(user.id);
      setStats(data);
    } catch (e) {
      console.error('Error loading stats:', e);
    } finally {
      setLoadingStats(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
      await loadStats();
    } finally {
      setRefreshing(false);
    }
  };

  const handleProfileUpdated = async (updatedProfile: Profile) => {
    await refreshProfile();
    setEditModalVisible(false);
  };

  const handleChangeAvatar = async () => {
    if (!user || !profile) return;
    setUploadingAvatar(true);
    try {
      const newAvatarUrl = await pickAndUploadAvatar(user.id);
      if (newAvatarUrl) {
        await updateProfile(user.id, { avatar_url: newAvatarUrl });
        await refreshProfile();
      }
    } catch (e) {
      showAlert({
        title: 'Erreur',
        message: 'Impossible de changer la photo de profil.',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSignOut = () => {
    showAlert({
      title: 'Déconnexion',
      message: 'Êtes-vous sûr de vouloir vous déconnecter ?',
      buttons: [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/login');
          },
        },
      ],
    });
  };

  const handleCopyCode = async () => {
    if (!profile?.secret_code) return;
    try {
      if (
        typeof navigator !== 'undefined' &&
        (navigator as any).clipboard &&
        (navigator as any).clipboard.writeText
      ) {
        await (navigator as any).clipboard.writeText(profile.secret_code);
      } else {
        const mod = await import('expo-clipboard');
        await mod.setStringAsync(profile.secret_code);
      }
      showAlert({
        title: 'Copié',
        message: 'Le code confidentiel a été copié dans le presse-papiers.',
      });
    } catch (e) {
      showAlert({
        title: 'Erreur',
        message: 'Impossible de copier le code sur cette plateforme.',
      });
    }
  };

  const handleToggleSecretCode = () => {
    setShowSecretCode((prev) => !prev);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profil</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setEditModalVisible(true)}
          >
            <Edit2 size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={styles.profileSection}>
          <TouchableOpacity
            style={styles.avatarWrapper}
            onPress={handleChangeAvatar}
            disabled={uploadingAvatar}
            activeOpacity={0.8}
          >
            <View style={styles.avatarContainer}>
              {profile?.avatar_url ? (
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={styles.avatar}
                />
              ) : (
                <UserCircle size={80} color={theme.primary} />
              )}
            </View>
            <View
              style={[
                styles.avatarEditBadge,
                { backgroundColor: theme.primary },
              ]}
            >
              {uploadingAvatar ? (
                <ActivityIndicator size={12} color="#fff" />
              ) : (
                <Camera size={14} color="#fff" />
              )}
            </View>
          </TouchableOpacity>
          <Text style={styles.userName}>
            {profile?.first_name || profile?.last_name
              ? `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim()
              : 'Utilisateur'}
          </Text>
          <View style={styles.emailContainer}>
            <Mail size={16} color={theme.textSecondary} />
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>
        </View>

        {/* Karma Card */}
        <View style={styles.section}>
          <View
            style={[
              styles.karmaCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={styles.karmaContent}>
              <Zap size={32} color={theme.warning} />
              <View style={styles.karmaText}>
                <Text
                  style={[styles.karmaLabel, { color: theme.textSecondary }]}
                >
                  Score de générosité
                </Text>
                <Text style={[styles.karmaValue, { color: theme.text }]}>
                  {profile?.karma_score ?? 50} points
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Statistics Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Statistiques</Text>
          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <BookOpen size={24} color={theme.primary} />
              <Text style={[styles.statValue, { color: theme.text }]}>
                {loadingStats ? '-' : stats.booksCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Livres
              </Text>
            </View>
            <View
              style={[
                styles.statCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Calendar size={24} color={theme.secondary} />
              <Text style={[styles.statValue, { color: theme.text }]}>
                {loadingStats ? '-' : stats.activeLoansCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Prêts actifs
              </Text>
            </View>
            <View
              style={[
                styles.statCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Users size={24} color={theme.warning} />
              <Text style={[styles.statValue, { color: theme.text }]}>
                {loadingStats ? '-' : stats.borrowersCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Emprunteurs
              </Text>
            </View>
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle as StyleProp<TextStyle>}>
            Paramètres
          </Text>
          <View
            style={[
              styles.settingsCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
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
                <Text style={[styles.settingText, { color: theme.text }]}>
                  {colorScheme === 'dark' ? 'Mode sombre' : 'Mode clair'}
                </Text>
              </View>
              <Text
                style={[styles.settingValue, { color: theme.textSecondary }]}
              >
                {colorScheme === 'dark' ? 'Activé' : 'Désactivé'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Secret Code Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations</Text>
          <View
            style={[
              styles.settingsCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Text style={[styles.settingText, { color: theme.text }]}>
                  Code confidentiel
                </Text>
              </View>
              <View style={styles.rowAlignCenter}>
                <Text
                  selectable={true}
                  style={[
                    styles.settingValue,
                    {
                      fontFamily: 'monospace',
                      marginRight: 8,
                      color: theme.textSecondary,
                    },
                  ]}
                >
                  {showSecretCode ? profile?.secret_code : '•••••'}
                </Text>
                <TouchableOpacity
                  onPress={handleToggleSecretCode}
                  disabled={!profile?.secret_code}
                >
                  {showSecretCode ? (
                    <EyeOff size={24} color={theme.textSecondary} />
                  ) : (
                    <Eye size={24} color={theme.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Section */}
        <View style={styles.section}>
          <View
            style={[
              styles.settingsCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <TouchableOpacity
              style={[styles.settingItem, styles.logoutItem]}
              onPress={handleSignOut}
            >
              <View style={styles.settingLeft}>
                <LogOut size={20} color={theme.error} />
                <Text
                  style={[
                    styles.settingText,
                    styles.logoutText,
                    { color: theme.error },
                  ]}
                >
                  Se déconnecter
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textTertiary }]}>
            Version 1.0.0
          </Text>
          <Text style={[styles.footerText, { color: theme.textTertiary }]}>
            Bookmate
          </Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        profile={profile}
        userEmail={user?.email}
        onProfileUpdated={handleProfileUpdated}
        colorScheme={colorScheme}
      />

      <CustomAlert {...alertProps} theme={theme} />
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
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.text,
    },
    editButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.surface,
    },
    profileSection: {
      alignItems: 'center',
      paddingVertical: 32,
      paddingHorizontal: 20,
    },
    avatarWrapper: {
      position: 'relative',
      marginBottom: 16,
    },
    avatarContainer: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.surface,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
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
    karmaCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    karmaContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    karmaText: {
      justifyContent: 'center',
    },
    karmaLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    karmaValue: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.text,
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
    avatarEditBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 28,
      height: 28,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.background,
    },
  });
