import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
  StyleProp,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { findBooks } from '@/lib/api';
import { Book } from '@/types/database';
import { BookOpen as BookOpenIcon } from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import BookCardProgress from '@/components/BookCardProgress';
import { LibraryHeader } from '@/components/library/LibraryHeader';
import { LibraryFilterBar } from '@/components/library/LibraryFilterBar';
import { useLibraryFilters } from '@/hooks/useLibraryFilters';

export default function LibraryScreen() {
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: StyleProp<any> = createStyles(theme);
  const router = useRouter();

  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [progressRefreshKey, setProgressRefreshKey] = useState(0);

  const {
    filters,
    setSearchQuery,
    setFilterStatus,
    setFilterGenre,
    setFilterAuthor,
    setFilterReadingStatus,
    resetAllFilters,
    activeFilterCount,
    applyAllFilters,
    getUniqueGenres,
    getUniqueAuthors,
    invalidateCache,
  } = useLibraryFilters();

  // ── Chargement initial
  useEffect(() => {
    fetchBooks();
  }, []);

  // ── Réappliquer les filtres à chaque changement
  useEffect(() => {
    runFilters();
  }, [filters, books]);

  // ── Rafraîchir la progression à chaque focus
  useFocusEffect(
    useCallback(() => {
      invalidateCache();
      setProgressRefreshKey((k) => k + 1);
      runFilters();
    }, []),
  );

  const runFilters = useCallback(async () => {
    const result = await applyAllFilters(books);
    console.log('result', result);
    setFilteredBooks(result);
  }, [applyAllFilters, books]);

  const fetchBooks = async () => {
    try {
      const { data, error } = await findBooks();
      if (error) throw error;
      setBooks(data || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    invalidateCache();
    setProgressRefreshKey((k) => k + 1);
    fetchBooks();
  };

  // ── Listes dynamiques
  const uniqueGenres = getUniqueGenres(books);
  const uniqueAuthors = getUniqueAuthors(books);
  const availableCount = books.filter((b) => b.status === 'available').length;
  const borrowedCount = books.filter((b) => b.status === 'borrowed').length;

  // ── Rendu d'un livre
  const renderBook = ({ item }: { item: Book }) => (
    <TouchableOpacity
      style={styles.bookCard}
      onPress={() => router.push(`/book/${item.id}`)}
      activeOpacity={0.75}
    >
      <View style={styles.bookCover}>
        {item.cover_image_url ? (
          <Image
            source={{ uri: item.cover_image_url }}
            style={styles.bookCoverImage}
            resizeMode="cover"
          />
        ) : (
          <BookOpenIcon size={32} color={theme.textTertiary} />
        )}
      </View>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.bookAuthors} numberOfLines={1}>
          {item.authors}
        </Text>
        {item.genre && (
          <Text style={styles.bookGenre} numberOfLines={1}>
            {item.genre}
          </Text>
        )}
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                item.status === 'available'
                  ? theme.success + '20'
                  : theme.warning + '20',
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  item.status === 'available' ? theme.success : theme.warning,
              },
            ]}
          >
            {item.status === 'available' ? 'Disponible' : 'Emprunté'}
          </Text>
        </View>
        <BookCardProgress
          bookId={item.id}
          theme={theme}
          refreshKey={progressRefreshKey}
        />
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <BookOpenIcon size={64} color={theme.textTertiary} />
      <Text style={styles.emptyTitle}>
        {activeFilterCount > 0 || filters.searchQuery
          ? 'Aucun résultat'
          : 'Aucun livre'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {activeFilterCount > 0 || filters.searchQuery
          ? 'Essayez de modifier vos filtres ou votre recherche'
          : 'Commencez par ajouter des livres à votre bibliothèque'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── En-tête ─────────────────────────────────────────────────── */}
      <LibraryHeader
        onAddPress={() => router.push('/book/add')}
        theme={theme}
      />

      {/* ── Barre de recherche + filtres expandable ──────────────────── */}
      <LibraryFilterBar
        searchQuery={filters.searchQuery}
        onSearchChange={setSearchQuery}
        filterStatus={filters.filterStatus}
        onFilterStatusChange={setFilterStatus}
        filterGenre={filters.filterGenre}
        onFilterGenreChange={setFilterGenre}
        filterAuthor={filters.filterAuthor}
        onFilterAuthorChange={setFilterAuthor}
        filterReadingStatus={filters.filterReadingStatus}
        onFilterReadingStatusChange={setFilterReadingStatus}
        uniqueGenres={uniqueGenres}
        uniqueAuthors={uniqueAuthors}
        availableCount={availableCount}
        borrowedCount={borrowedCount}
        totalCount={books.length}
        expanded={filtersExpanded}
        onExpandToggle={() => setFiltersExpanded((v) => !v)}
        activeFilterCount={activeFilterCount}
        onReset={resetAllFilters}
        theme={theme}
      />

      {/* ── Liste des livres ─────────────────────────────────────────── */}
      <FlatList
        data={filteredBooks}
        renderItem={renderBook}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    centerContent: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    // ── Carte livre
    bookCard: {
      flexDirection: 'row',
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    bookCover: {
      width: 80,
      height: 120,
      borderRadius: 8,
      backgroundColor: theme.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
      overflow: 'hidden',
    },
    bookCoverImage: {
      width: 80,
      height: 120,
      borderRadius: 8,
    },
    bookInfo: {
      flex: 1,
      justifyContent: 'space-between',
    },
    bookTitle: {
      fontSize: 16,
      fontWeight: '600' as const,
      color: theme.text,
      marginBottom: 4,
    },
    bookAuthors: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    bookGenre: {
      fontSize: 12,
      color: theme.textTertiary,
      marginBottom: 8,
    },
    statusBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600' as const,
    },
    // ── État vide
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '600' as const,
      color: theme.text,
      marginTop: 16,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 32,
    },
  });
