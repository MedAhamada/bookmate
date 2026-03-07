import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleProp,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { ArrowLeft, ScanLine } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { fetchBookByISBN } from '@/lib/bookApi';

export default function ScanBarcodeScreen() {
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: StyleProp<any> = createStyles(theme);
  const router = useRouter();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;

    setScanned(true);
    setLoading(true);

    try {
      const bookInfo = await fetchBookByISBN(data);

      if (bookInfo) {
        const sourceLabel =
          bookInfo.source === 'google' ? 'Google Books' : 'Open Library';
        Alert.alert(
          'Livre trouvé',
          `${bookInfo.title}\nAuteur(s): ${bookInfo.authors || 'Inconnu'}\n(Source: ${sourceLabel})`,
          [
            {
              text: 'Annuler',
              onPress: () => {
                setScanned(false);
                setLoading(false);
              },
            },
            {
              text: 'Ajouter',
              onPress: () => {
                router.replace({
                  pathname: '/book/add',
                  params: {
                    isbn: data,
                    title: bookInfo.title || '',
                    authors: bookInfo.authors || '',
                    cover: bookInfo.cover || '',
                    description: bookInfo.description || '',
                    genre: bookInfo.genre || '',
                    language: bookInfo.language || '',
                    publisher: bookInfo.publisher || '',
                    publication_date: bookInfo.publication_date || '',
                    page_count: bookInfo.page_count?.toString() || '',
                  },
                });
              },
            },
          ],
        );
      } else {
        Alert.alert(
          'Livre non trouvé',
          "Aucune information trouvée pour cet ISBN. Voulez-vous l'ajouter manuellement ou utiliser l'import intelligent ?",
          [
            {
              text: 'Annuler',
              onPress: () => {
                setScanned(false);
                setLoading(false);
              },
            },
            {
              text: 'Import intelligent',
              onPress: () => {
                router.replace({
                  pathname: '/book/smart-import',
                  params: { isbn: data },
                });
              },
            },
            {
              text: 'Ajouter manuellement',
              onPress: () => {
                router.replace({
                  pathname: '/book/add',
                  params: { isbn: data },
                });
              },
            },
          ],
        );
      }
    } catch (error) {
      Alert.alert(
        'Erreur',
        'Impossible de récupérer les informations du livre',
        [
          {
            text: 'OK',
            onPress: () => {
              setScanned(false);
              setLoading(false);
            },
          },
          {
            text: 'Import intelligent',
            onPress: () => {
              router.replace({
                pathname: '/book/smart-import',
                params: { isbn: data },
              });
            },
          },
        ],
      );
    }
  };

  if (!permission) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scanner ISBN</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.permissionContainer}>
          <ScanLine size={64} color={theme.textTertiary} />
          <Text style={styles.permissionTitle}>Autorisation requise</Text>
          <Text style={styles.permissionText}>
            Nous avons besoin de votre autorisation pour accéder à la caméra
            afin de scanner les codes-barres ISBN.
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <Text style={styles.permissionButtonText}>Autoriser l'accès</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top'] as Edge[]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          disabled={loading}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>
          Scanner ISBN
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <CameraView
        style={styles.camera}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <Text style={styles.instructionText}>
            Positionnez le code-barres ISBN dans le cadre
          </Text>
          {loading && (
            <ActivityIndicator
              size="large"
              color="#FFFFFF"
              style={styles.loadingIndicator}
            />
          )}
        </View>
      </CameraView>
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    centerContent: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
    permissionContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
      backgroundColor: theme.background,
    },
    permissionTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.text,
      marginTop: 24,
      marginBottom: 12,
    },
    permissionText: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 32,
    },
    permissionButton: {
      backgroundColor: theme.primary,
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 12,
    },
    permissionButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    camera: {
      flex: 1,
    },
    overlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    scanArea: {
      width: 280,
      height: 200,
      position: 'relative',
    },
    corner: {
      position: 'absolute',
      width: 40,
      height: 40,
      borderColor: '#FFFFFF',
    },
    topLeft: {
      top: 0,
      left: 0,
      borderTopWidth: 4,
      borderLeftWidth: 4,
    },
    topRight: {
      top: 0,
      right: 0,
      borderTopWidth: 4,
      borderRightWidth: 4,
    },
    bottomLeft: {
      bottom: 0,
      left: 0,
      borderBottomWidth: 4,
      borderLeftWidth: 4,
    },
    bottomRight: {
      bottom: 0,
      right: 0,
      borderBottomWidth: 4,
      borderRightWidth: 4,
    },
    instructionText: {
      color: '#FFFFFF',
      fontSize: 16,
      textAlign: 'center',
      marginTop: 40,
      paddingHorizontal: 40,
    },
    loadingIndicator: {
      marginTop: 20,
    },
  });
