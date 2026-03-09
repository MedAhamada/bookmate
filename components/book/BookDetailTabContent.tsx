import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  Plus,
  FileText,
  History,
  ShoppingBag,
  Pencil,
  Info,
} from 'lucide-react-native';
import { Theme } from '@/constants/theme';
import { Book } from '@/types/database';
import StarRating from '@/components/StarRating';
import ReadingProgressBar from '@/components/ReadingProgressBar';
import ReadingStatsChart from '@/components/ReadingStatsChart';
import NoteCard, { NoteData } from '@/components/NoteCard';
import LoanHistoryCard from '@/components/LoanHistoryCard';
import { LoanHistoryItem } from '@/components/LoanHistoryCard';
import { ReadingStatus, PurchaseInfo } from '@/hooks/useBookLocalData';
import ReadingStatusSelector from '@/components/ReadingStatusSelector';
import { useBookLoans } from '@/hooks/useBookLoans';

// Mock reading activity data (pages read per day)
const MOCK_READING_DATA = [15, 32, 0, 45, 28, 12, 38];

// Helper functions
export const languageLabel = (code?: string) => {
  switch (code) {
    case 'fr':
      return 'Français';
    case 'en':
      return 'English';
    case 'ar':
      return 'العربية';
    default:
      return 'Français';
  }
};

export const conditionLabel = (code?: string) => {
  switch (code) {
    case 'new':
      return 'Neuf';
    case 'very_good':
      return 'Très bon';
    case 'good':
      return 'Bon';
    case 'poor':
      return 'Mauvais';
    default:
      return 'Bon';
  }
};

interface DetailsTabProps {
  book: Book;
  theme: Theme;
  purchaseInfo: PurchaseInfo;
  onEditPurchaseInfo: () => void;
  onEditDescription: () => void;
  onEditBookInfo: () => void;
}

export function DetailsTab({
  book,
  theme,
  purchaseInfo,
  onEditPurchaseInfo,
  onEditDescription,
  onEditBookInfo,
}: DetailsTabProps) {
  const styles = createStyles(theme);

  const hasPurchaseInfo =
    purchaseInfo.price ||
    purchaseInfo.seller ||
    purchaseInfo.purchaseDate ||
    purchaseInfo.location;

  return (
    <View style={styles.tabContent}>
      {/* Description Section */}
      <View style={[styles.detailsSection, { marginBottom: 16 }]}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <FileText size={18} color={theme.textSecondary} />
            <Text style={styles.sectionTitle}>Description</Text>
          </View>
          <TouchableOpacity
            onPress={onEditDescription}
            style={styles.editButton}
          >
            <Pencil size={16} color={theme.primary} />
          </TouchableOpacity>
        </View>
        {book.description ? (
          <Text style={styles.description}>{book.description}</Text>
        ) : (
          <TouchableOpacity
            style={styles.emptyPurchaseInfo}
            onPress={onEditDescription}
          >
            <Text style={styles.emptyPurchaseText}>
              Ajouter une description
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Book Details */}
      <View style={styles.detailsSection}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Info size={18} color={theme.textSecondary} />
            <Text style={styles.sectionTitle}>Informations</Text>
          </View>
          <TouchableOpacity onPress={onEditBookInfo} style={styles.editButton}>
            <Pencil size={16} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {book.isbn && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>ISBN</Text>
            <Text selectable={true} style={styles.detailValue}>
              {book.isbn}
            </Text>
          </View>
        )}

        {book.genre && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Genre</Text>
            <Text selectable={true} style={styles.detailValue}>
              {book.genre}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Langue</Text>
          <Text style={styles.detailValue}>{languageLabel(book.language)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>État</Text>
          <Text style={styles.detailValue}>
            {conditionLabel(book.condition)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Exemplaires</Text>
          <Text style={styles.detailValue}>{book.copies ?? 1}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Pages</Text>
          <Text style={styles.detailValue}>{book.page_count ?? 'N/A'}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Éditeur</Text>
          <Text style={styles.detailValue}>{book.publisher || 'N/A'}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date de publication</Text>
          <Text style={styles.detailValue}>
            {book.publication_date || 'N/A'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date d'ajout</Text>
          <Text style={styles.detailValue}>
            {new Date(book.added_date).toLocaleDateString('fr-FR')}
          </Text>
        </View>
      </View>

      {/* Purchase Info Section */}
      <View style={[styles.detailsSection, { marginTop: 16 }]}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <ShoppingBag size={18} color={theme.textSecondary} />
            <Text style={styles.sectionTitle}>Informations d'achat</Text>
          </View>
          <TouchableOpacity
            onPress={onEditPurchaseInfo}
            style={styles.editButton}
          >
            <Pencil size={16} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {hasPurchaseInfo ? (
          <>
            {purchaseInfo.price !== undefined && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Prix</Text>
                <Text style={styles.detailValue}>
                  {purchaseInfo.price.toFixed(2)} {purchaseInfo.currency || '€'}
                </Text>
              </View>
            )}

            {purchaseInfo.seller && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Vendeur</Text>
                <Text style={styles.detailValue}>{purchaseInfo.seller}</Text>
              </View>
            )}

            {purchaseInfo.purchaseDate && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Date d'achat</Text>
                <Text style={styles.detailValue}>
                  {purchaseInfo.purchaseDate}
                </Text>
              </View>
            )}

            {purchaseInfo.location && (
              <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.detailLabel}>Lieu</Text>
                <Text style={styles.detailValue}>{purchaseInfo.location}</Text>
              </View>
            )}
          </>
        ) : (
          <TouchableOpacity
            style={styles.emptyPurchaseInfo}
            onPress={onEditPurchaseInfo}
          >
            <Text style={styles.emptyPurchaseText}>
              Ajouter les informations d'achat
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ─── Reading Tab ─────────────────────────────────────────────

interface ReadingTabProps {
  theme: Theme;
  rating: number;
  setRating: (rating: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  setTotalPages: (pages: number) => void;
  readingStatus: ReadingStatus;
  setReadingStatus: (status: ReadingStatus) => void;
}

export function ReadingTab({
  theme,
  rating,
  setRating,
  currentPage,
  setCurrentPage,
  totalPages,
  setTotalPages,
  readingStatus,
  setReadingStatus,
}: ReadingTabProps) {
  const styles = createStyles(theme);

  return (
    <View style={styles.tabContent}>
      {/* Reading Status Section */}
      <ReadingStatusSelector
        status={readingStatus}
        onChange={setReadingStatus}
        theme={theme}
      />

      {/* Rating Section */}
      <View style={styles.ratingSection}>
        <Text style={styles.sectionTitle}>Ma note</Text>
        <StarRating rating={rating} onChange={setRating} theme={theme} />
      </View>

      {/* Reading Progress */}
      <View style={styles.progressSection}>
        <ReadingProgressBar
          currentPage={currentPage}
          totalPages={totalPages}
          onCurrentPageChange={setCurrentPage}
          onTotalPagesChange={setTotalPages}
          theme={theme}
        />
      </View>

      {/* Reading Stats Chart */}
      <View style={styles.statsSection}>
        <ReadingStatsChart data={MOCK_READING_DATA} theme={theme} />
      </View>
    </View>
  );
}

// ─── Notes Tab ───────────────────────────────────────────────

interface NotesTabProps {
  theme: Theme;
  notes: NoteData[];
  onAddNote: () => void;
  onDeleteNote: (id: string) => void;
}

export function NotesTab({
  theme,
  notes,
  onAddNote,
  onDeleteNote,
}: NotesTabProps) {
  const styles = createStyles(theme);

  return (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabHeaderTitle}>
          {notes.length} note{notes.length !== 1 ? 's' : ''}
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.secondary }]}
          onPress={onAddNote}
        >
          <Plus size={18} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      {notes.length === 0 ? (
        <View style={styles.emptyState}>
          <FileText size={48} color={theme.textTertiary} />
          <Text style={styles.emptyStateText}>Aucune note</Text>
          <Text style={styles.emptyStateSubtext}>
            Notez vos réflexions et pensées sur ce livre
          </Text>
        </View>
      ) : (
        notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onDelete={onDeleteNote}
            theme={theme}
          />
        ))
      )}
    </View>
  );
}

interface LoansTabProps {
  theme: Theme;
  bookId: string;
}

export function LoansTab({ theme, bookId }: LoansTabProps) {
  const styles = createStyles(theme);
  const { loans, loading } = useBookLoans(bookId);

  const loanItems: LoanHistoryItem[] = loans.map((loan) => ({
    id: loan.id,
    borrowerName: loan.borrower.name,
    loanDate: new Date(loan.loan_date),
    returnDate: loan.actual_return_date
      ? new Date(loan.actual_return_date)
      : undefined,
    expectedReturnDate: new Date(loan.expected_return_date),
    status: loan.status,
  }));

  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabHeaderTitle}>Historique des prêts</Text>

      {loading ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : loanItems.length === 0 ? (
        <View style={styles.emptyState}>
          <History size={48} color={theme.textTertiary} />
          <Text style={styles.emptyStateText}>Aucun prêt</Text>
          <Text style={styles.emptyStateSubtext}>
            Ce livre n'a jamais été prêté
          </Text>
        </View>
      ) : (
        loanItems.map((loan) => (
          <LoanHistoryCard key={loan.id} loan={loan} theme={theme} />
        ))
      )}
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    tabContent: {
      padding: 16,
    },
    tabHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    tabHeaderTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 16,
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: theme.primary,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
    },
    addButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      marginBottom: 12,
    },
    ratingSection: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      alignItems: 'center',
    },
    progressSection: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    statsSection: {
      marginBottom: 16,
    },
    detailsSection: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    editButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.primary + '15',
    },
    emptyPurchaseInfo: {
      paddingVertical: 20,
      alignItems: 'center',
    },
    emptyPurchaseText: {
      fontSize: 14,
      color: theme.primary,
      fontWeight: '500',
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    detailLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      marginRight: 1,
    },
    detailValue: {
      fontSize: 14,
      color: theme.text,
    },
    descriptionContainer: {
      marginTop: 16,
    },
    description: {
      fontSize: 14,
      color: theme.text,
      lineHeight: 22,
      marginTop: 8,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 48,
    },
    emptyStateText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textSecondary,
      marginTop: 16,
    },
    emptyStateSubtext: {
      fontSize: 14,
      color: theme.textTertiary,
      textAlign: 'center',
      marginTop: 4,
    },
  });
