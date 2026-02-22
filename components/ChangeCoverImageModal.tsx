import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  TextStyle,
  Dimensions,
  ViewStyle,
} from 'react-native';
import {
  X,
  Link,
  Camera,
  Image as ImageIcon,
  Check,
  AlertCircle,
} from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Haptics from 'expo-haptics';
import { simulateImageUpload } from '@/lib/fakeUploadApi';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type UploadSource = 'url' | 'camera' | 'gallery';

interface ChangeCoverImageModalProps {
  visible: boolean;
  currentCoverUrl?: string;
  onClose: () => void;
  onSave: (newCoverUrl: string) => void;
  theme: Theme;
}

export default function ChangeCoverImageModal({
  visible,
  currentCoverUrl,
  onClose,
  onSave,
  theme,
}: ChangeCoverImageModalProps) {
  const styles = createStyles(theme);

  // States
  const [urlInput, setUrlInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<UploadSource>('url');

  const handleClose = () => {
    setUrlInput('');
    setSelectedImage(null);
    setError(null);
    setActiveTab('url');
    onClose();
  };

  const compressImage = async (imageUri: string): Promise<string> => {
    try {
      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 600, height: 900 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      return result.uri;
    } catch (err) {
      console.error('Error compressing image:', err);
      return imageUri;
    }
  };

  const handleUrlSubmit = async () => {
    if (!urlInput.trim()) {
      setError('Veuillez entrer une URL');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await simulateImageUpload(urlInput.trim(), 'url');

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onSave(result.imageUrl);
        handleClose();
      } else {
        setError(result.message);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (err) {
      setError('Une erreur est survenue');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCameraCapture = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission refusée',
          'Veuillez autoriser l\'accès à la caméra dans les paramètres'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        aspect: [9, 14],
        quality: 0.8,
      });

      if (!result.cancelled) {
        const uri = result.assets[0].uri;
        const compressedUri = await compressImage(uri);
        setSelectedImage(compressedUri);
        setError(null);
      }
    } catch (err) {
      setError('Erreur lors de la capture');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleGalleryPick = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission refusée',
          'Veuillez autoriser l\'accès à la galerie dans les paramètres'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        aspect: [9, 14],
        quality: 0.8,
      });

      if (!result.cancelled) {
        const uri = result.assets[0].uri;
        const compressedUri = await compressImage(uri);
        setSelectedImage(compressedUri);
        setError(null);
      }
    } catch (err) {
      setError('Erreur lors de la sélection');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handlePhotoSubmit = async () => {
    if (!selectedImage) {
      setError('Veuillez sélectionner une image');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await simulateImageUpload(selectedImage, activeTab as 'camera' | 'gallery');

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onSave(result.imageUrl);
        handleClose();
      } else {
        setError(result.message);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (err) {
      setError('Une erreur est survenue');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.dismissArea}
          activeOpacity={1}
          onPress={handleClose}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitle}>
                <ImageIcon size={24} color={theme.primary} />
                <Text style={styles.title}>Changer la couverture</Text>
              </View>
              <TouchableOpacity
                onPress={handleClose}
                disabled={loading}
                style={styles.closeButton}
              >
                <X size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.scrollContainer}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
                  {/* Tabs */}
                  <View style={styles.tabsContainer}>
                    <TouchableOpacity
                      style={[
                        styles.tabButton,
                        activeTab === 'url' && styles.tabButtonActive,
                      ]}
                      onPress={() => {
                        setActiveTab('url');
                        setSelectedImage(null);
                        setError(null);
                      }}
                      disabled={loading}
                    >
                      <Link size={18} color={activeTab === 'url' ? theme.primary : theme.textTertiary} />
                      <Text
                        style={[
                          styles.tabLabel,
                          activeTab === 'url' && styles.tabLabelActive,
                        ]}
                      >
                        URL
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.tabButton,
                        (activeTab === 'camera' || activeTab === 'gallery') &&
                          styles.tabButtonActive,
                      ]}
                      onPress={() => {
                        setActiveTab('camera');
                        setUrlInput('');
                        setError(null);
                      }}
                      disabled={loading}
                    >
                      <Camera size={18} color={(activeTab === 'camera' || activeTab === 'gallery') ? theme.primary : theme.textTertiary} />
                      <Text
                        style={[
                          styles.tabLabel,
                          (activeTab === 'camera' || activeTab === 'gallery') &&
                            styles.tabLabelActive,
                        ]}
                      >
                        Photo
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* URL Tab Content */}
                  {activeTab === 'url' && (
                    <View style={styles.tabContent}>
                      <Text style={styles.label}>Lien de la couverture</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="https://example.com/cover.jpg"
                        placeholderTextColor={theme.textTertiary}
                        value={urlInput}
                        onChangeText={setUrlInput}
                        editable={!loading}
                        keyboardType="url"
                      />

                      {/* Error Message */}
                      {error && (
                        <View style={styles.errorContainer}>
                          <AlertCircle size={16} color={theme.error} />
                          <Text style={styles.errorText}>{error}</Text>
                        </View>
                      )}

                      {/* Submit Button */}
                      <TouchableOpacity
                        style={[
                          styles.submitButton,
                          loading && styles.submitButtonDisabled,
                        ]}
                        onPress={handleUrlSubmit}
                        disabled={loading || !urlInput.trim()}
                        activeOpacity={0.7}
                      >
                        {loading ? (
                          <ActivityIndicator
                            size="small"
                            color={theme.background}
                          />
                        ) : (
                          <>
                            <Check size={18} color={theme.background} />
                            <Text style={styles.submitButtonText}>Valider</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Photo Tab Content */}
                  {(activeTab === 'camera' || activeTab === 'gallery') && (
                    <View style={styles.tabContent}>
                      {/* Image Preview */}
                      {selectedImage && (
                        <View style={styles.previewContainer}>
                          <Image
                            source={{ uri: selectedImage }}
                            style={styles.previewImage}
                          />
                        </View>
                      )}

                      {/* Photo Options */}
                      {!selectedImage && (
                        <View style={styles.photoOptions}>
                          <TouchableOpacity
                            style={[
                              styles.photoButton,
                              activeTab === 'camera' && styles.photoButtonActive,
                            ]}
                            onPress={handleCameraCapture}
                            disabled={loading}
                          >
                            <Camera
                              size={32}
                              color={
                                activeTab === 'camera'
                                  ? theme.primary
                                  : theme.textTertiary
                              }
                            />
                            <Text
                              style={[
                                styles.photoButtonLabel,
                                activeTab === 'camera' &&
                                  styles.photoButtonLabelActive,
                              ]}
                            >
                              Caméra
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[
                              styles.photoButton,
                              activeTab === 'gallery' && styles.photoButtonActive,
                            ]}
                            onPress={handleGalleryPick}
                            disabled={loading}
                          >
                            <ImageIcon
                              size={32}
                              color={
                                activeTab === 'gallery'
                                  ? theme.primary
                                  : theme.textTertiary
                              }
                            />
                            <Text
                              style={[
                                styles.photoButtonLabel,
                                activeTab === 'gallery' &&
                                  styles.photoButtonLabelActive,
                              ]}
                            >
                              Galerie
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {/* Error Message */}
                      {error && (
                        <View style={styles.errorContainer}>
                          <AlertCircle size={16} color={theme.error} />
                          <Text style={styles.errorText}>{error}</Text>
                        </View>
                      )}

                      {/* Action Buttons */}
                      <View style={styles.actionButtonsContainer}>
                        {selectedImage && (
                          <TouchableOpacity
                            style={[styles.actionButton, styles.resetButton]}
                            onPress={() => {
                              setSelectedImage(null);
                              setError(null);
                            }}
                            disabled={loading}
                          >
                            <Text style={styles.resetButtonText}>Nouvelle photo</Text>
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          style={[
                            styles.submitButton,
                            (!selectedImage || loading) &&
                              styles.submitButtonDisabled,
                          ]}
                          onPress={handlePhotoSubmit}
                          disabled={loading || !selectedImage}
                          activeOpacity={0.7}
                        >
                          {loading ? (
                            <ActivityIndicator
                              size="small"
                              color={theme.background}
                            />
                          ) : (
                            <>
                              <Check size={18} color={theme.background} />
                              <Text style={styles.submitButtonText}>Valider</Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
      );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    } as ViewStyle,
    dismissArea: {
      flex: 1,
    } as ViewStyle,
    keyboardView: {
      maxHeight: SCREEN_HEIGHT * 0.85,
    } as ViewStyle,
    modalContent: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingBottom: 20,
      overflow: 'hidden',
    } as ViewStyle,
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    } as ViewStyle,
    headerTitle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    } as ViewStyle,
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    closeButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 20,
      backgroundColor: theme.background,
    } as ViewStyle,
    scrollContainer: {
      maxHeight: SCREEN_HEIGHT * 0.6,
    } as ViewStyle,
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 20,
    } as ViewStyle,
    tabsContainer: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingBottom: 12,
    } as ViewStyle,
    tabButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 8,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    } as ViewStyle,
    tabButtonActive: {
      borderBottomColor: theme.primary,
    } as ViewStyle,
    tabLabel: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textTertiary,
    },
    tabLabelActive: {
      color: theme.primary,
    },
    tabContent: {
      marginBottom: 24,
    } as ViewStyle,
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 10,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 14,
      color: theme.text,
      backgroundColor: theme.background,
      marginBottom: 16,
    } as TextStyle,
    photoOptions: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 20,
    } as ViewStyle,
    photoButton: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 24,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: theme.border,
      backgroundColor: theme.background,
    } as ViewStyle,
    photoButtonActive: {
      borderColor: theme.primary,
      backgroundColor: theme.primary + '10',
    } as ViewStyle,
    photoButtonLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textTertiary,
      marginTop: 12,
    },
    photoButtonLabelActive: {
      color: theme.primary,
    },
    previewContainer: {
      alignItems: 'center',
      marginBottom: 20,
      borderRadius: 12,
      overflow: 'hidden',
    } as ViewStyle,
    previewImage: {
      width: 150,
      height: 225,
      borderRadius: 12,
    } as ViewStyle,
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.error + '15',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 16,
      gap: 8,
    } as ViewStyle,
    errorText: {
      fontSize: 13,
      color: theme.error,
      fontWeight: '500',
      flex: 1,
    },
    submitButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.primary,
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 16,
    } as ViewStyle,
    submitButtonDisabled: {
      opacity: 0.5,
    } as ViewStyle,
    submitButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.background,
    },
    actionButtonsContainer: {
      gap: 12,
    } as ViewStyle,
    actionButton: {
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
    } as ViewStyle,
    resetButton: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
    } as ViewStyle,
    resetButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.text,
    },
  });

