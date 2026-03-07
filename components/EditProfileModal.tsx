import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { lightTheme, darkTheme, Theme } from '@/constants/theme';
import { Profile } from '@/types/database';
import { updateProfile } from '@/lib/profileApi';
import CustomAlert from '@/components/ui/CustomAlert';
import { useAlert } from '@/hooks/useAlert';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  profile: Profile | null;
  userEmail: string | undefined;
  onProfileUpdated: (updatedProfile: Profile) => void;
  colorScheme: 'light' | 'dark';
}

export default function EditProfileModal({
  visible,
  onClose,
  profile,
  userEmail,
  onProfileUpdated,
  colorScheme,
}: EditProfileModalProps) {
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme);

  const [firstName, setFirstName] = useState(profile?.first_name || '');
  const [lastName, setLastName] = useState(profile?.last_name || '');
  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useAlert();

  const handleSave = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const updates: { first_name?: string | null; last_name?: string | null } =
        {};
      if (firstName !== profile.first_name)
        updates.first_name = firstName || null;
      if (lastName !== profile.last_name) updates.last_name = lastName || null;
      if (Object.keys(updates).length === 0) {
        onClose();
        return;
      }
      const updatedProfile = await updateProfile(profile.user_id, updates);
      if (updatedProfile) {
        onProfileUpdated(updatedProfile);
        onClose();
      } else {
        showAlert({
          title: 'Erreur',
          message: 'Impossible de mettre à jour le profil',
        });
      }
    } catch (e) {
      showAlert({ title: 'Erreur', message: 'Une erreur est survenue' });
      console.error('Error saving profile:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFirstName(profile?.first_name || '');
    setLastName(profile?.last_name || '');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
        edges={['top', 'bottom']}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.title, { color: theme.text }]}>
            Informations du profil
          </Text>
          <TouchableOpacity onPress={handleClose} disabled={loading}>
            <X size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* Content - Scrollable */}
        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={styles.scrollContentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* First Name Section */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Prénom
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Entrez votre prénom"
              placeholderTextColor={theme.textSecondary}
              value={firstName}
              onChangeText={setFirstName}
              editable={!loading}
            />
          </View>

          {/* Last Name Section */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Nom
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Entrez votre nom"
              placeholderTextColor={theme.textSecondary}
              value={lastName}
              onChangeText={setLastName}
              editable={!loading}
            />
          </View>

          {/* Email Section (Read-only) */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Email
            </Text>
            <View
              style={[
                styles.readOnlyInput,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text
                style={[styles.readOnlyText, { color: theme.textSecondary }]}
              >
                {userEmail}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View
          style={[
            styles.footer,
            { borderTopColor: theme.border, backgroundColor: theme.background },
          ]}
        >
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.surface }]}
            onPress={handleClose}
            disabled={loading}
          >
            <Text style={[styles.cancelText, { color: theme.text }]}>
              Annuler
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              { backgroundColor: theme.primary, opacity: loading ? 0.6 : 1 },
            ]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveText}>Enregistrer</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
      <CustomAlert {...alertProps} theme={theme} />
    </Modal>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { flex: 1 } as ViewStyle,
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
    } as ViewStyle,
    title: { fontSize: 20, fontWeight: '600' } as TextStyle,
    scrollContent: { flex: 1 } as ViewStyle,
    scrollContentContainer: {
      paddingHorizontal: 20,
      paddingTop: 24,
    } as ViewStyle,
    section: { marginBottom: 20 } as ViewStyle,
    label: {
      fontSize: 12,
      fontWeight: '600',
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    } as TextStyle,
    input: {
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 13,
      fontSize: 15,
    } as TextStyle,
    readOnlyInput: {
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 13,
    } as ViewStyle,
    readOnlyText: { fontSize: 15 } as TextStyle,
    footer: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderTopWidth: 1,
    } as ViewStyle,
    button: {
      flex: 1,
      borderRadius: 10,
      paddingVertical: 13,
      justifyContent: 'center',
      alignItems: 'center',
    } as ViewStyle,
    cancelText: { fontSize: 15, fontWeight: '600' } as TextStyle,
    saveText: { fontSize: 15, fontWeight: '600', color: '#fff' } as TextStyle,
  });
