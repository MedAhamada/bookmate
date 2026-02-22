import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, ShoppingBag } from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import { PurchaseInfo } from '@/hooks/useBookLocalData';

interface EditPurchaseInfoModalProps {
  visible: boolean;
  purchaseInfo: PurchaseInfo;
  onClose: () => void;
  onSave: (info: PurchaseInfo) => void;
  theme: Theme;
}

export default function EditPurchaseInfoModal({
  visible,
  purchaseInfo,
  onClose,
  onSave,
  theme,
}: EditPurchaseInfoModalProps) {
  const [price, setPrice] = useState('');
  const [seller, setSeller] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [location, setLocation] = useState('');

  const insets = useSafeAreaInsets();
  const styles = createStyles(theme, insets.bottom);

  useEffect(() => {
    if (visible) {
      setPrice(purchaseInfo.price?.toString() || '');
      setSeller(purchaseInfo.seller || '');
      setPurchaseDate(purchaseInfo.purchaseDate || '');
      setLocation(purchaseInfo.location || '');
    }
  }, [visible, purchaseInfo]);

  const handleSave = () => {
    const info: PurchaseInfo = {
      price: price ? parseFloat(price) : undefined,
      currency: '€',
      seller: seller || undefined,
      purchaseDate: purchaseDate || undefined,
      location: location || undefined,
    };
    onSave(info);
    onClose();
  };

  const formatDateInput = (text: string) => {
    // Remove non-numeric characters
    const cleaned = text.replace(/\D/g, '');

    // Format as DD/MM/YYYY
    if (cleaned.length <= 2) {
      return cleaned;
    } else if (cleaned.length <= 4) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    } else {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    }
  };

  const handleDateChange = (text: string) => {
    setPurchaseDate(formatDateInput(text));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.modalContainer}
            >
              <View style={styles.modalContent}>
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.headerTitle}>
                    <ShoppingBag size={24} color={theme.primary} />
                    <Text style={styles.title as TextStyle}>
                      Informations d'achat
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={onClose}
                    style={styles.closeButton}
                  >
                    <X size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.form}
                  showsVerticalScrollIndicator={false}
                >
                  {/* Price */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label as TextStyle}>Prix</Text>
                    <View style={styles.priceInputContainer}>
                      <TextInput
                        style={styles.priceInput}
                        value={price}
                        onChangeText={setPrice}
                        placeholder="0.00"
                        placeholderTextColor={theme.textTertiary}
                        keyboardType="decimal-pad"
                      />
                      <View style={styles.currencyBadge}>
                        <Text style={styles.currencyText as TextStyle}>€</Text>
                      </View>
                    </View>
                  </View>

                  {/* Seller */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label as TextStyle}>Vendeur</Text>
                    <TextInput
                      style={styles.input}
                      value={seller}
                      onChangeText={setSeller}
                      placeholder="Ex: Amazon, Fnac, Librairie..."
                      placeholderTextColor={theme.textTertiary}
                    />
                  </View>

                  {/* Purchase Date */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label as TextStyle}>Date d'achat</Text>
                    <TextInput
                      style={styles.input}
                      value={purchaseDate}
                      onChangeText={handleDateChange}
                      placeholder="JJ/MM/AAAA"
                      placeholderTextColor={theme.textTertiary}
                      keyboardType="numeric"
                      maxLength={10}
                    />
                  </View>

                  {/* Location */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label as TextStyle}>Lieu d'achat</Text>
                    <TextInput
                      style={styles.input}
                      value={location}
                      onChangeText={setLocation}
                      placeholder="Ex: Paris, En ligne..."
                      placeholderTextColor={theme.textTertiary}
                    />
                  </View>
                </ScrollView>

                {/* Actions */}
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={onClose}
                  >
                    <Text style={styles.cancelButtonText as TextStyle}>
                      Annuler
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, styles.saveButton]}
                    onPress={handleSave}
                  >
                    <Text style={styles.saveButtonText as TextStyle}>
                      Enregistrer
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const createStyles = (theme: Theme, bottomInset: number) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContainer: {
      maxHeight: '80%',
    },
    modalContent: {
      backgroundColor: theme.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: 20,
      paddingBottom: Math.max(bottomInset, 24),
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginBottom: 20,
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
      padding: 4,
    },
    form: {
      paddingHorizontal: 20,
    },
    inputGroup: {
      marginBottom: 20,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: theme.text,
      borderWidth: 1,
      borderColor: theme.border,
    },
    priceInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    priceInput: {
      flex: 1,
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 16,
      color: theme.text,
      borderWidth: 1,
      borderColor: theme.border,
    },
    currencyBadge: {
      backgroundColor: theme.primary + '20',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderRadius: 12,
    },
    currencyText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.primary,
    },
    actions: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    button: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: theme.surface,
      borderWidth: 1,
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
