import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { findBooks } from '@/lib/api';
import { Book } from '@/types/database';
import {
  Plus,
  Search,
  Filter,
  BookOpen as BookOpenIcon,
} from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import BookCardProgress from '@/components/BookCardProgress';

export default function LibraryScreen() {
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles = createStyles(theme);
  const router = useRouter();

  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'available' | 'borrowed'
  >('all');
  const [progressRefreshKey, setProgressRefreshKey] = useState(0);

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filterStatus, books]);

  // Refresh reading progress data every time the screen gains focus
  useFocusEffect(
    useCallback(() => {
      setProgressRefreshKey((k) => k + 1);
    }, []),
  );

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

  const applyFilters = () => {
    let filtered = books;

    if (filterStatus !== 'all') {
      filtered = filtered.filter((book) => book.status === filterStatus);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (book) =>
          book.title.toLowerCase().includes(query) ||
          book.authors.toLowerCase().includes(query) ||
          book.genre?.toLowerCase().includes(query),
      );
    }

    setFilteredBooks(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    setProgressRefreshKey((k) => k + 1);
    fetchBooks();
  };

  const renderBook = ({ item }: { item: Book }) => (
    <TouchableOpacity
      style={styles.bookCard}
      onPress={() => router.push(`/book/${item.id}`)}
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
      <Text style={styles.emptyTitle}>Aucun livre</Text>
      <Text style={styles.emptySubtitle}>
        Commencez par ajouter des livres à votre bibliothèque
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
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ma Bibliothèque</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/book/add')}
        >
          <Plus size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={20} color={theme.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher par titre, auteur..."
            placeholderTextColor={theme.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filterStatus === 'all' && styles.filterButtonActive,
          ]}
          onPress={() => setFilterStatus('all')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filterStatus === 'all' && styles.filterButtonTextActive,
            ]}
          >
            Tous ({books.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filterStatus === 'available' && styles.filterButtonActive,
          ]}
          onPress={() => setFilterStatus('available')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filterStatus === 'available' && styles.filterButtonTextActive,
            ]}
          >
            Disponibles ({books.filter((b) => b.status === 'available').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filterStatus === 'borrowed' && styles.filterButtonActive,
          ]}
          onPress={() => setFilterStatus('borrowed')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filterStatus === 'borrowed' && styles.filterButtonTextActive,
            ]}
          >
            Empruntés ({books.filter((b) => b.status === 'borrowed').length})
          </Text>
        </TouchableOpacity>
      </View>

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
    addButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchContainer: {
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    searchInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      height: 48,
      gap: 12,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: theme.text,
    },
    filterContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      marginBottom: 16,
      gap: 8,
    },
    filterButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    filterButtonActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    filterButtonText: {
      fontSize: 14,
      color: theme.textSecondary,
      fontWeight: '500',
    },
    filterButtonTextActive: {
      color: '#FFFFFF',
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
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
    bookCoverText: {
      fontSize: 40,
    },
    bookInfo: {
      flex: 1,
      justifyContent: 'space-between',
    },
    bookTitle: {
      fontSize: 16,
      fontWeight: '600',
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
      fontWeight: '600',
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.text,
      marginTop: 16,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });
