import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TextStyle,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, ShoppingBag } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme, Theme } from '@/constants/theme';
import { PurchaseInfo } from '@/hooks/useBookLocalData';
import { updateBook } from '@/lib/api';
import { useAlert } from '@/hooks/useAlert';
import CustomAlert from '@/components/ui/CustomAlert';
import * as Haptics from 'expo-haptics';

const formatDateInput = (dateStr: string): string => {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export default function EditPurchaseInfoScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, purchaseInfo: purchaseInfoStr } = useLocalSearchParams();
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme, insets.bottom);

  const [price, setPrice] = useState('');
  const [seller, setSeller] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const { alertProps, showAlert } = useAlert();

  useEffect(() => {
    if (purchaseInfoStr) {
      try {
        const info = JSON.parse(
          Array.isArray(purchaseInfoStr) ? purchaseInfoStr[0] : purchaseInfoStr,
        ) as PurchaseInfo;
        setPrice(info.price?.toString() || '');
        setSeller(info.seller || '');
        setPurchaseDate(formatDateInput(info.purchaseDate || ''));
        setLocation(info.location || '');
      } catch (e) {
        // Handle parsing error
      }
    }
  }, [purchaseInfoStr]);

  const handleClose = () => {
    router.back();
  };

  const handleSave = async () => {
    if (!id) return;

    setLoading(true);
    try {
      const purchaseInfo: PurchaseInfo = {
        price: price ? parseFloat(price) : undefined,
        currency: '€',
        seller: seller || undefined,
        purchaseDate: purchaseDate || undefined,
        location: location || undefined,
      };

      const { error } = await updateBook(id as string, {
        purchase_info: purchaseInfo,
      });

      if (error) throw error;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error: any) {
      console.error('Error saving purchase info:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showAlert({
        title: 'Erreur',
        message:
          error.message || "Impossible de sauvegarder les informations d'achat",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        translucent
        backgroundColor="transparent"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        // keyboardVerticalOffset={Platform.OS === 'android' ? 120 : 0}
        style={styles.keyboardAvoid}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <ShoppingBag size={24} color={theme.primary} />
            <Text style={styles.title as TextStyle}>Informations d'achat</Text>
          </View>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeButton}
            disabled={loading}
          >
            <X size={24} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            {/* Price */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Prix</Text>
              <View style={styles.priceRow}>
                <TextInput
                  style={[styles.input, styles.priceInput]}
                  value={price}
                  onChangeText={setPrice}
                  placeholder="0.00"
                  placeholderTextColor={theme.textTertiary}
                  keyboardType="decimal-pad"
                  editable={!loading}
                />
                <Text style={styles.currency as TextStyle}>€</Text>
              </View>
            </View>

            {/* Seller */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Vendeur</Text>
              <TextInput
                style={styles.input}
                value={seller}
                onChangeText={setSeller}
                placeholder="Ex: Librairie, Amazon, etc."
                placeholderTextColor={theme.textTertiary}
                editable={!loading}
              />
            </View>

            {/* Purchase Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Date d'achat</Text>
              <TextInput
                style={styles.input}
                value={purchaseDate}
                onChangeText={setPurchaseDate}
                placeholder="AAAA-MM-JJ"
                placeholderTextColor={theme.textTertiary}
                editable={!loading}
              />
            </View>

            {/* Location */}
            <View style={styles.inputGroup}>
              <Text style={styles.label as TextStyle}>Lieu</Text>
              <TextInput
                style={styles.input}
                value={location}
                onChangeText={setLocation}
                placeholder="Ex: Paris, Lille, etc."
                placeholderTextColor={theme.textTertiary}
                editable={!loading}
              />
            </View>
          </View>
        </ScrollView>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleClose}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText as TextStyle}>Annuler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              styles.saveButton,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText as TextStyle}>
                Enregistrer
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <CustomAlert {...alertProps} theme={theme} />
    </View>
  );
}

const createStyles = (theme: Theme, bottomInset: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    keyboardAvoid: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      paddingTop: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    headerTitle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.text,
    },
    closeButton: {
      padding: 8,
      marginTop: -4,
      marginRight: -4,
    },
    scrollContent: {
      flex: 1,
    },
    form: {
      padding: 20,
      paddingBottom: 30,
      gap: 16,
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.text,
    },
    input: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: theme.text,
    },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    priceInput: {
      flex: 1,
    },
    currency: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
      paddingRight: 8,
    },
    actions: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingVertical: 16,
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      // paddingBottom: Math.max(bottomInset, 24) + 16,
    },
    button: {
      flex: 1,
      height: 52,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    cancelButton: {
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    cancelButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    saveButton: {
      backgroundColor: theme.primary,
    },
    saveButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });
