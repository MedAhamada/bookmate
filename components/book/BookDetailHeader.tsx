import React, { useState } from 'react';
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  MoreVertical,
  Edit,
  Trash2,
  BookOpen,
  HandHelping,
  CheckCircle,
  Image,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Theme } from '@/constants/theme';
import { Book } from '@/types/database';
import { ReadingStatus } from '@/hooks/useBookLocalData';
import ActionMenuBottomSheet, {
  ActionMenuItem,
} from '@/components/ActionMenuBottomSheet';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const HEADER_MAX_HEIGHT = 300;
export const HEADER_MIN_HEIGHT = 100;

interface BookDetailHeaderProps {
  book: Book;
  bookId: string;
  theme: Theme;
  colorScheme: string | undefined;
  headerAnimatedStyle: any;
  coverAnimatedStyle: any;
  titleAnimatedStyle: any;
  readingStatus: ReadingStatus;
  onDelete: () => void;
  onMarkAsRead: () => void;
  onChangeCover?: () => void;
  coverLoading?: boolean;
}

export default function BookDetailHeader({
  book,
  bookId,
  theme,
  colorScheme,
  headerAnimatedStyle,
  coverAnimatedStyle,
  titleAnimatedStyle,
  readingStatus,
  onDelete,
  onMarkAsRead,
  onChangeCover,
  coverLoading,
}: BookDetailHeaderProps) {
  const styles = createStyles(theme);
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);

  const handleOpenMenu = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMenuVisible(true);
  };

  const isBookLoaned = book.status !== 'available';
  const isAlreadyRead = readingStatus === 'read';

  const menuActions: ActionMenuItem[] = [
    /*
    {
      key: 'changeCover',
      label: coverLoading ? 'Chargement...' : 'Changer la couverture',
      icon: coverLoading
        ? <ActivityIndicator size={22} color={theme.primary} />
        : <Image size={22} color={theme.primary} />,
      onPress: onChangeCover || (() => {}),
      disabled: coverLoading,
    },*/
    {
      key: 'edit',
      label: 'Modifier',
      icon: <Edit size={22} color={theme.primary} />,
      onPress: () => router.push(`/book/edit/${bookId}` as any),
    },
    {
      key: 'loan',
      label: 'Prêter le livre',
      icon: (
        <HandHelping
          size={22}
          color={isBookLoaned ? theme.textTertiary : theme.secondary}
        />
      ),
      onPress: () =>
        router.push({ pathname: '/loan/add' as any, params: { bookId } }),
      disabled: isBookLoaned,
      disabledLabel: 'Ce livre est actuellement prêté',
    },
    {
      key: 'markAsRead',
      label: 'Marquer comme lu',
      icon: (
        <CheckCircle
          size={22}
          color={isAlreadyRead ? theme.textTertiary : theme.success}
        />
      ),
      onPress: onMarkAsRead,
      disabled: isAlreadyRead,
      disabledLabel: 'Déjà marqué comme lu',
    },
    {
      key: 'delete',
      label: 'Supprimer',
      icon: <Trash2 size={22} color={theme.error} />,
      onPress: onDelete,
      color: theme.error,
    },
  ];

  return (
    <Animated.View style={[styles.headerContainer, headerAnimatedStyle]}>
      {book.cover_image_url ? (
        <Animated.Image
          source={{ uri: book.cover_image_url }}
          style={[styles.headerCoverImage, coverAnimatedStyle]}
          resizeMode="cover"
          blurRadius={2}
        />
      ) : (
        <Animated.View style={[styles.headerPlaceholder, coverAnimatedStyle]}>
          <BookOpen size={64} color={theme.textTertiary} />
        </Animated.View>
      )}

      <LinearGradient
        colors={[
          'transparent',
          colorScheme === 'dark'
            ? 'rgba(17,24,39,0.8)'
            : 'rgba(255,255,255,0.8)',
          theme.background,
        ]}
        style={styles.headerGradient}
      />

      {/* Collapsed Title */}
      <Animated.View style={[styles.collapsedTitle, titleAnimatedStyle]}>
        <Text style={styles.collapsedTitleText as TextStyle} numberOfLines={1}>
          {book.title}
        </Text>
      </Animated.View>

      {/* Floating Action Buttons */}
      <SafeAreaView style={styles.floatingHeader} edges={['top'] as Edge[]}>
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={22} color={theme.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.floatingButton}
          onPress={handleOpenMenu}
        >
          <MoreVertical size={22} color={theme.text} />
        </TouchableOpacity>
      </SafeAreaView>

      {/* Action Menu Bottom Sheet */}
      <ActionMenuBottomSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        actions={menuActions}
        theme={theme}
        title="Actions"
      />
    </Animated.View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    headerContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
      overflow: 'hidden',
    },
    headerCoverImage: {
      ...StyleSheet.absoluteFillObject,
      width: SCREEN_WIDTH,
      height: HEADER_MAX_HEIGHT,
    },
    headerPlaceholder: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerGradient: {
      ...StyleSheet.absoluteFillObject,
    },
    collapsedTitle: {
      position: 'absolute',
      bottom: 16,
      left: 60,
      right: 60,
    },
    collapsedTitleText: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
    },
    floatingHeader: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    floatingButton: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: theme.background + 'E6',
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
  });
