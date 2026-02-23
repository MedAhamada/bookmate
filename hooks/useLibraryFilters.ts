import { useState, useRef, useCallback } from 'react';
import { Book, BookStatus } from '@/types/database';
import {
  ReadingStatus,
  BookProgressData,
  getBookLocalData,
} from '@/hooks/useBookLocalData';

export type LibraryFilterStatus = 'all' | BookStatus;
export type LibraryFilterReadingStatus = 'all' | ReadingStatus;

export interface LibraryFilters {
  searchQuery: string;
  filterStatus: LibraryFilterStatus;
  filterGenre: string; // '' = all
  filterAuthor: string; // '' = all
  filterReadingStatus: LibraryFilterReadingStatus;
}

const DEFAULT_FILTERS: LibraryFilters = {
  searchQuery: '',
  filterStatus: 'all',
  filterGenre: '',
  filterAuthor: '',
  filterReadingStatus: 'all',
};

export function useLibraryFilters() {
  const [filters, setFilters] = useState<LibraryFilters>(DEFAULT_FILTERS);

  // In-memory cache: bookId -> BookProgressData
  const progressCache = useRef<Map<string, BookProgressData>>(new Map());

  /** Vide le cache (à appeler au refresh / focus) */
  const invalidateCache = useCallback(() => {
    progressCache.current.clear();
  }, []);

  const setSearchQuery = useCallback((v: string) => {
    setFilters((f) => ({ ...f, searchQuery: v }));
  }, []);

  const setFilterStatus = useCallback((v: LibraryFilterStatus) => {
    setFilters((f) => ({ ...f, filterStatus: v }));
  }, []);

  const setFilterGenre = useCallback((v: string) => {
    setFilters((f) => ({ ...f, filterGenre: v }));
  }, []);

  const setFilterAuthor = useCallback((v: string) => {
    setFilters((f) => ({ ...f, filterAuthor: v }));
  }, []);

  const setFilterReadingStatus = useCallback(
    (v: LibraryFilterReadingStatus) => {
      setFilters((f) => ({ ...f, filterReadingStatus: v }));
    },
    [],
  );

  const resetAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  /** Nombre de filtres actifs (hors recherche) */
  const activeFilterCount =
    (filters.filterStatus !== 'all' ? 1 : 0) +
    (filters.filterGenre !== '' ? 1 : 0) +
    (filters.filterAuthor !== '' ? 1 : 0) +
    (filters.filterReadingStatus !== 'all' ? 1 : 0);

  /**
   * Applique tous les filtres sur la liste de livres.
   * Charge les données de lecture depuis AsyncStorage avec cache mémoire.
   */
  const applyAllFilters = useCallback(
    async (books: Book[]): Promise<Book[]> => {
      const {
        searchQuery,
        filterStatus,
        filterGenre,
        filterAuthor,
        filterReadingStatus,
      } = filters;

      // Charger les données manquantes depuis AsyncStorage en parallèle
      if (filterReadingStatus !== 'all') {
        const missing = books.filter((b) => !progressCache.current.has(b.id));
        if (missing.length > 0) {
          const results = await Promise.all(
            missing.map((b) => getBookLocalData(b.id)),
          );
          missing.forEach((b, i) => {
            progressCache.current.set(b.id, results[i]);
          });
        }
      }

      let filtered = books;

      // Filtre statut bibliothèque
      if (filterStatus !== 'all') {
        filtered = filtered.filter((b) => b.status === filterStatus);
      }

      // Filtre genre
      if (filterGenre !== '') {
        filtered = filtered.filter((b) => b.genre === filterGenre);
      }

      // Filtre auteur
      if (filterAuthor !== '') {
        filtered = filtered.filter((b) => b.authors === filterAuthor);
      }

      // Filtre statut de lecture (AsyncStorage)
      if (filterReadingStatus !== 'all') {
        filtered = filtered.filter((b) => {
          const data = progressCache.current.get(b.id);
          return data ? data.readingStatus === filterReadingStatus : false;
        });
      }

      // Recherche texte
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.authors.toLowerCase().includes(q) ||
            b.genre?.toLowerCase().includes(q),
        );
      }

      return filtered;
    },
    [filters],
  );

  /** Calcule les valeurs uniques de genre depuis la liste complète */
  const getUniqueGenres = useCallback((books: Book[]): string[] => {
    const genres = books
      .map((b) => b.genre)
      .filter((g): g is string => !!g && g.trim() !== '');
    return Array.from(new Set(genres)).sort();
  }, []);

  /** Calcule les valeurs uniques d'auteur depuis la liste complète */
  const getUniqueAuthors = useCallback((books: Book[]): string[] => {
    const authors = books
      .map((b) => b.authors)
      .filter((a): a is string => !!a && a.trim() !== '');
    return Array.from(new Set(authors)).sort();
  }, []);

  return {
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
  };
}
