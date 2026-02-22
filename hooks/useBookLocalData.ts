import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QuoteData } from '@/components/QuoteCard';
import { NoteData } from '@/components/NoteCard';

export type ReadingStatus = 'to_read' | 'reading' | 'read';

export interface BookProgressData {
  currentPage: number;
  totalPages: number;
  readingStatus: ReadingStatus;
  rating: number;
}

/**
 * Standalone async function to read a single book's local data from AsyncStorage.
 * Used for lazy-loading progress in book cards without instantiating the full hook.
 */
export async function getBookLocalData(
  bookId: string,
): Promise<BookProgressData> {
  const defaults: BookProgressData = {
    currentPage: 0,
    totalPages: 0,
    readingStatus: 'to_read',
    rating: 0,
  };
  try {
    const data = await AsyncStorage.getItem(`book_data_${bookId}`);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        currentPage: parsed.currentPage || 0,
        totalPages: parsed.totalPages || 0,
        readingStatus: parsed.readingStatus || 'to_read',
        rating: parsed.rating || 0,
      };
    }
    return defaults;
  } catch {
    return defaults;
  }
}

export interface PurchaseInfo {
  price?: number;
  currency?: string;
  seller?: string;
  purchaseDate?: string;
  location?: string;
}

interface BookLocalData {
  rating: number;
  currentPage: number;
  totalPages: number;
  quotes: QuoteData[];
  notes: NoteData[];
  readingStatus: ReadingStatus;
  purchaseInfo: PurchaseInfo;
}

interface UseBookLocalDataReturn extends BookLocalData {
  setRating: (rating: number) => void;
  setCurrentPage: (page: number) => void;
  setTotalPages: (pages: number) => void;
  setReadingStatus: (status: ReadingStatus) => void;
  setPurchaseInfo: (info: PurchaseInfo) => void;
  setQuotes: React.Dispatch<React.SetStateAction<QuoteData[]>>;
  setNotes: React.Dispatch<React.SetStateAction<NoteData[]>>;
  addQuote: (data: { text: string; page?: number }) => void;
  addNote: (data: { text: string; title?: string }) => void;
  deleteQuote: (id: string) => void;
  deleteNote: (id: string) => void;
  clearLocalData: () => Promise<void>;
}

export function useBookLocalData(
  bookId: string | undefined,
): UseBookLocalDataReturn {
  const [rating, setRating] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [quotes, setQuotes] = useState<QuoteData[]>([]);
  const [notes, setNotes] = useState<NoteData[]>([]);
  const [readingStatus, setReadingStatus] = useState<ReadingStatus>('to_read');
  const [purchaseInfo, setPurchaseInfo] = useState<PurchaseInfo>({});

  const storageKey = `book_data_${bookId}`;

  // Load data on mount
  useEffect(() => {
    if (bookId) {
      loadLocalData();
    }
  }, [bookId]);

  // Save data when it changes
  useEffect(() => {
    if (bookId) {
      saveLocalData();
    }
  }, [
    rating,
    currentPage,
    totalPages,
    quotes,
    notes,
    readingStatus,
    purchaseInfo,
  ]);

  const loadLocalData = async () => {
    try {
      const data = await AsyncStorage.getItem(storageKey);
      if (data) {
        const parsed = JSON.parse(data);
        setRating(parsed.rating || 0);
        setCurrentPage(parsed.currentPage || 0);
        setTotalPages(parsed.totalPages || 0);
        setReadingStatus(parsed.readingStatus || 'to_read');
        setPurchaseInfo(parsed.purchaseInfo || {});
        setQuotes(
          (parsed.quotes || []).map((q: any) => ({
            ...q,
            createdAt: new Date(q.createdAt),
          })),
        );
        setNotes(
          (parsed.notes || []).map((n: any) => ({
            ...n,
            createdAt: new Date(n.createdAt),
          })),
        );
      }
    } catch (error) {
      console.error('Error loading local data:', error);
    }
  };

  const saveLocalData = async () => {
    try {
      const data = {
        rating,
        currentPage,
        totalPages,
        quotes,
        notes,
        readingStatus,
        purchaseInfo,
      };
      await AsyncStorage.setItem(storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving local data:', error);
    }
  };

  const addQuote = (data: { text: string; page?: number }) => {
    const newQuote: QuoteData = {
      id: Date.now().toString(),
      text: data.text,
      page: data.page,
      createdAt: new Date(),
    };
    setQuotes((prev) => [newQuote, ...prev]);
  };

  const addNote = (data: { text: string; title?: string }) => {
    const newNote: NoteData = {
      id: Date.now().toString(),
      title: data.title,
      content: data.text,
      createdAt: new Date(),
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const deleteQuote = (id: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const clearLocalData = async () => {
    await AsyncStorage.removeItem(storageKey);
  };

  return {
    rating,
    currentPage,
    totalPages,
    quotes,
    notes,
    readingStatus,
    purchaseInfo,
    setRating,
    setCurrentPage,
    setTotalPages,
    setReadingStatus,
    setPurchaseInfo,
    setQuotes,
    setNotes,
    addQuote,
    addNote,
    deleteQuote,
    deleteNote,
    clearLocalData,
  };
}
