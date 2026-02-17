import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Edit, Trash2, BookOpen } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Theme } from '@/constants/theme';
import { Book } from '@/types/database';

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
  onDelete: () => void;
}

export default function BookDetailHeader({
  book,
  bookId,
  theme,
  colorScheme,
  headerAnimatedStyle,
  coverAnimatedStyle,
  titleAnimatedStyle,
  onDelete,
}: BookDetailHeaderProps) {
  const styles = createStyles(theme);
  const router = useRouter();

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
          colorScheme === 'dark' ? 'rgba(17,24,39,0.8)' : 'rgba(255,255,255,0.8)',
          theme.background,
        ]}
        style={styles.headerGradient}
      />

      {/* Collapsed Title */}
      <Animated.View style={[styles.collapsedTitle, titleAnimatedStyle]}>
        <Text style={styles.collapsedTitleText} numberOfLines={1}>
          {book.title}
        </Text>
      </Animated.View>

      {/* Floating Action Buttons */}
      <SafeAreaView style={styles.floatingHeader} edges={['top']}>
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={22} color={theme.text} />
        </TouchableOpacity>

        <View style={styles.floatingActions}>
          <TouchableOpacity
            style={styles.floatingButton}
            onPress={() => router.push(`/book/edit/${bookId}` as any)}
          >
            <Edit size={20} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.floatingButton} onPress={onDelete}>
            <Trash2 size={20} color={theme.error} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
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
      right: 100,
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
    floatingActions: {
      flexDirection: 'row',
      gap: 8,
    },
  });

