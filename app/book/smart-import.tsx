import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import {
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react-native';
import { smartImport, SmartImportResult } from '@/lib/bookApi';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

export default function SmartImportScreen() {
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme);
  const router = useRouter();
  const params = useLocalSearchParams();
  const isbn = (params?.isbn as string) || '';

  const [frontCover, setFrontCover] = useState<{
    uri: string;
    name?: string;
    type?: string;
  } | null>(null);
  const [backCover, setBackCover] = useState<{
    uri: string;
    name?: string;
    type?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const onPrimary = (theme as any).onPrimary || '#fff';

  useEffect(() => {
    (async () => {
      try {
        // silence type system by using any when types aren't available in the analysis environment
        await ImagePicker.requestCameraPermissionsAsync();
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  const takePhoto = async (target: 'front' | 'back') => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
        allowsEditing: true,
      });
      if (
        !result.canceled &&
        (result as any).assets &&
        (result as any).assets.length > 0
      ) {
        const asset = (result as any).assets[0];
        await addImageForTarget(target, asset.uri);
      }
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de prendre la photo');
    }
  };

  const pickFromGallery = async (target: 'front' | 'back') => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        quality: 0.8,
        allowsMultipleSelection: false,
      });
      if (
        !result.canceled &&
        (result as any).assets &&
        (result as any).assets.length > 0
      ) {
        const asset = (result as any).assets[0];
        await addImageForTarget(target, asset.uri);
      }
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de sélectionner des images');
    }
  };

  const addImageForTarget = async (target: 'front' | 'back', uri: string) => {
    try {
      const name = uri.split('/').pop();
      const file = { uri, name, type: 'image/jpeg' };

      if (target === 'front') {
        setFrontCover(file);
      } else if (target === 'back') {
        setBackCover(file);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Erreur', "Impossible d'optimiser l'image");
    }
  };

  const clearFront = () => setFrontCover(null);
  const clearBack = () => setBackCover(null);

  const handleSend = async () => {
    if (!isbn) {
      Alert.alert('Erreur', 'ISBN non fourni');
      return;
    }

    if (!frontCover && !backCover) {
      Alert.alert('Erreur', 'Ajoutez au moins une photo');
      return;
    }

    setLoading(true);
    try {
      const filesPayload = {
        frontCover: frontCover || null,
        backCover: backCover || null,
      };

      const { data, error } = await smartImport(isbn, filesPayload as any);
      if (error) throw error;
      const res: SmartImportResult = data as any;
      if (res.found) {
        // Redirect to add page with metadata
        router.replace({
          pathname: '/book/add',
          params: {
            isbn,
            title: res.result?.title || '',
            authors: res.result?.authors || '',
            description: res.result?.description || '',
            genre: res.result?.genre || '',
            language: res.result?.language || '',
            cover: res.result?.front_cover_image,
          },
        });
      } else {
        Alert.alert(
          'Aucune donnée',
          "L'import n'a pas permis de trouver des informations. Vous pouvez ajouter manuellement.",
          [
            { text: 'Annuler', onPress: () => {} },
            {
              text: 'Ajouter manuellement',
              onPress: () =>
                router.replace({ pathname: '/book/add', params: { isbn } }),
            },
          ],
        );
      }
    } catch (err: any) {
      Alert.alert('Erreur', err.message || "Échec de l'import");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          disabled={loading}
        >
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle as any}>Import intelligent</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.label as any}>ISBN :</Text>
        <Text style={styles.isbn as any}>{isbn}</Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={() => takePhoto('front')}
          >
            <Camera size={18} color={onPrimary} />
            <Text style={styles.actionText as any}>Photo couv. avant</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={() => pickFromGallery('front')}
          >
            <ImageIcon size={18} color={onPrimary} />
            <Text style={styles.actionText as any}>Galerie couv. avant</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', marginBottom: 12 } as any}>
          {frontCover ? (
            <View
              style={
                {
                  ...styles.previewItem,
                  justifyContent: 'center',
                  alignItems: 'center',
                } as any
              }
            >
              <Image
                source={{ uri: frontCover.uri }}
                style={styles.previewImage}
              />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={clearFront}
              >
                <Trash2 size={14} color={onPrimary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View
              style={
                {
                  ...styles.previewItem,
                  justifyContent: 'center',
                  alignItems: 'center',
                } as any
              }
            >
              <Text style={{ color: theme.textSecondary } as any}>
                Aucune couv. avant
              </Text>
            </View>
          )}

          <View style={{ flex: 1 }} />
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={() => takePhoto('back')}
          >
            <Camera size={18} color={onPrimary} />
            <Text style={styles.actionText as any}>Photo couv. arrière</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={() => pickFromGallery('back')}
          >
            <ImageIcon size={18} color={onPrimary} />
            <Text style={styles.actionText as any}>Galerie couv. arrière</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', marginBottom: 12 } as any}>
          {backCover ? (
            <View
              style={
                {
                  ...styles.previewItem,
                  justifyContent: 'center',
                  alignItems: 'center',
                } as any
              }
            >
              <Image
                source={{ uri: backCover.uri }}
                style={styles.previewImage}
              />
              <TouchableOpacity style={styles.removeButton} onPress={clearBack}>
                <Trash2 size={14} color={onPrimary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View
              style={
                {
                  ...styles.previewItem,
                  justifyContent: 'center',
                  alignItems: 'center',
                } as any
              }
            >
              <Text style={{ color: theme.textSecondary } as any}>
                Aucune couv. arrière
              </Text>
            </View>
          )}

          <View style={{ flex: 1 }} />
        </View>

        <TouchableOpacity
          style={[styles.sendButton, { backgroundColor: theme.primary }]}
          onPress={handleSend}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.sendText as any}>Envoyer</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) =>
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
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    content: {
      padding: 20,
    },
    label: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 6,
    },
    isbn: {
      fontSize: 16,
      color: theme.text,
      marginBottom: 12,
    },
    actionsRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
      width: '100%',
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 8,
      gap: 8,
    },
    actionText: {
      color: theme.onPrimary || '#fff',
      fontWeight: '600',
    },
    previewList: {
      paddingVertical: 8,
    },
    previewItem: {
      width: 120,
      height: 160,
      marginRight: 12,
      position: 'relative',
    },
    previewImage: {
      width: '100%',
      height: '100%',
      borderRadius: 8,
    },
    removeButton: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: 'rgba(0,0,0,0.4)',
      padding: 6,
      borderRadius: 16,
    },
    sendButton: {
      marginTop: 20,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendText: {
      color: theme.onPrimary || '#fff',
      fontWeight: '700',
      fontSize: 16,
    },
  });
