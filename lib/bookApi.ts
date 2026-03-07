/**
 * ==========================================
 * BOOKS API FUNCTIONS
 * ==========================================
 */
import { apiClient } from '@/lib/apiClient';
import { Book, BookLanguage } from '@/types/database';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';

/**
 * Normalized book info returned by ISBN lookup
 */
export interface BookInfo {
  title: string;
  authors: string;
  description?: string;
  cover?: string;
  genre?: string;
  language?: BookLanguage;
  publisher?: string;
  publication_date?: string;
  page_count?: number;
  source: 'google' | 'openlibrary';
}

/**
 * Fetch book information from Google Books API
 */
export const fetchBookFromGoogleBooks = async (
  isbn: string,
): Promise<BookInfo | null> => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`,
    );
    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return null;
    }

    const selfLink = data.items[0].selfLink;
    if (selfLink) {
      // Fetch the full volume info to get all details (some fields are only in the full volume response)
      const volumeResponse = await fetch(selfLink);
      const volumeData = await volumeResponse.json();
      if (volumeData.volumeInfo) {
        const volumeInfo = volumeData.volumeInfo;
        const dataVolumeInfo = data.items[0].volumeInfo;
        data.items[0].volumeInfo = { ...dataVolumeInfo, ...volumeInfo };
      }
    }

    const volumeInfo = data.items[0].volumeInfo;

    // Map Google Books language code to our BookLanguage type
    const mapLanguage = (langCode?: string): BookLanguage | undefined => {
      if (!langCode) return undefined;
      const code = langCode.toLowerCase();
      if (code === 'fr') return 'fr';
      if (code === 'en') return 'en';
      if (code === 'ar') return 'ar';
      return undefined;
    };

    return {
      title: volumeInfo.subtitle
        ? `${volumeInfo.title}: ${volumeInfo.subtitle}`
        : volumeInfo.title || '',
      authors: volumeInfo.authors?.join(', ') || '',
      description: volumeInfo.description,
      cover:
        volumeInfo.imageLinks?.thumbnail?.replace('http://', 'https://') ||
        volumeInfo.imageLinks?.smallThumbnail?.replace('http://', 'https://'),
      genre: volumeInfo.categories?.join(', '),
      language: mapLanguage(volumeInfo.language),
      publisher: volumeInfo.publisher,
      publication_date: volumeInfo.publishedDate,
      page_count: volumeInfo.pageCount,
      source: 'google',
    };
  } catch (error) {
    console.error('Error fetching from Google Books:', error);
    return null;
  }
};

/**
 * Fetch book information from Open Library API
 */
export const fetchBookFromOpenLibrary = async (
  isbn: string,
): Promise<BookInfo | null> => {
  try {
    const response = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
    );
    const data = await response.json();
    const bookKey = `ISBN:${isbn}`;

    if (!data[bookKey]) {
      return null;
    }

    const book = data[bookKey];

    return {
      title: book.title || '',
      authors: book.authors?.map((a: any) => a.name).join(', ') || '',
      description: book.notes || book.excerpts?.[0]?.text,
      cover: book.cover?.large || book.cover?.medium || book.cover?.small,
      genre: book.subjects
        ?.slice(0, 3)
        .map((s: any) => s.name)
        .join(', '),
      publisher: book.publishers?.[0]?.name,
      publication_date: book.publish_date,
      page_count: book.number_of_pages,
      source: 'openlibrary',
    };
  } catch (error) {
    console.error('Error fetching from Open Library:', error);
    return null;
  }
};

/**
 * Fetch book by ISBN - tries Google Books first, then Open Library as fallback
 */
export const fetchBookByISBN = async (
  isbn: string,
): Promise<BookInfo | null> => {
  const googleResult = await fetchBookFromOpenLibrary(isbn);

  const openLibraryResult = await fetchBookFromGoogleBooks(isbn);

  if (!googleResult) {
    return openLibraryResult;
  }
  if (!openLibraryResult) {
    return googleResult;
  }

  const result: BookInfo = {
    title: openLibraryResult.title || googleResult.title,
    authors: openLibraryResult.authors || googleResult.authors,
    description: openLibraryResult.description || googleResult.description,
    cover: googleResult.cover || openLibraryResult.cover, // prefer Google cover if available
    genre: openLibraryResult.genre || googleResult.genre,
    publisher: openLibraryResult.publisher || googleResult.publisher,
    publication_date:
      openLibraryResult.publication_date || googleResult.publication_date,
    page_count: openLibraryResult.page_count || googleResult.page_count,
    source: 'google', // we can choose which source to prioritize for the "source" field
  };

  return result;
};

export const findBooks = async () => {
  const { data, error } = await apiClient.get<Book[]>('/books');
  return { data, error };
};

export const findBook = async (bookId: string) => {
  const { data, error } = await apiClient.get<Book>(`/books/${bookId}`);
  return { data, error };
};

export const createBook = async (bookData: Partial<Book>) => {
  const { data, error } = await apiClient.post<Book>(
    '/books',
    bookData as Record<string, unknown>,
  );
  return { data, error };
};

type NullablePartial<T> = { [K in keyof T]?: T[K] | null };

export const updateBook = async (
  bookId: string,
  bookData: NullablePartial<Book>,
) => {
  const { data, error } = await apiClient.patch<Book>(
    `/books/${bookId}`,
    bookData as Record<string, unknown>,
  );
  return { data, error };
};

/**
 * Pick an image from camera or gallery and upload it via the REST API.
 * Returns the signed URL of the uploaded cover image.
 */
export const pickAndUploadBookCover = async (
  _userId: string,
  bookId: string,
  source: 'camera' | 'gallery',
): Promise<string | null> => {
  try {
    // Request appropriate permissions
    if (source === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        console.error('Camera permissions denied');
        return null;
      }
    } else {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        console.error('Media library permissions denied');
        return null;
      }
    }

    // Launch camera or gallery
    const pickerOptions: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.8,
    };

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(pickerOptions)
        : await ImagePicker.launchImageLibraryAsync(pickerOptions);

    if (result.canceled) {
      return null;
    }

    const imageUri = result.assets[0].uri;
    const imageFile = new File(imageUri);
    const ext = imageFile.uri.split('.').pop() || 'jpg';

    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      name: `cover-${bookId}-${Date.now()}.${ext}`,
      type: imageFile.type || 'image/jpeg',
    } as any);

    const { data, error } = await apiClient.post<{ url: string }>(
      `/files/upload/book-cover/${bookId}`,
      formData,
    );

    if (error || !data) {
      console.error('Error uploading book cover:', error);
      return null;
    }

    return data.url;
  } catch (e) {
    console.error('Error picking and uploading book cover:', e);
    return null;
  }
};

export const findAvailableBooks = async () => {
  const { data, error } = await apiClient.get<Book[]>('/books/available');
  return { data, error };
};

export type SmartImportResult = {
  found: boolean;
  result?: {
    title: string;
    authors: string;
    description?: string;
    genre?: string;
    price?: string;
    language?: string;
    front_cover_image?: string;
    back_cover_image?: string;
  };
  error?: {
    status: number;
    statusText: string;
    message: string;
  };
};

export const smartImport = async (
  isbn: string,
  files: {
    frontCover?: { uri: string; name?: string; type?: string } | null;
    backCover?: { uri: string; name?: string; type?: string } | null;
  },
): Promise<{ data?: SmartImportResult; error?: any }> => {
  try {
    const formData = new FormData();
    formData.append('isbn', isbn);

    // front cover
    if (files.frontCover) {
      formData.append('front_cover_image', {
        uri: files.frontCover.uri,
        name: files.frontCover.name || 'front_cover.jpg',
        type: files.frontCover.type || 'image/jpeg',
      } as any);
    }

    // back cover
    if (files.backCover) {
      formData.append('back_cover_image', {
        uri: files.backCover.uri,
        name: files.backCover.name || 'back_cover.jpg',
        type: files.backCover.type || 'image/jpeg',
      } as any);
    }

    const { data, error } = await apiClient.post<SmartImportResult>(
      '/books/smart-import',
      formData,
    );

    if (error) {
      return { error: new Error(error.message) };
    }

    if (!data?.found) {
      return {
        error: new Error(
          `Book not found in OCR results: ${data?.error?.message || 'Unknown error'}`,
        ),
      };
    }

    return { data };
  } catch (error) {
    return { error };
  }
};

export const deleteBook = async (bookId: string) => {
  const { data, error } = await apiClient.delete<{ message: string }>(
    `/books/${bookId}`,
  );
  return { data, error };
};
