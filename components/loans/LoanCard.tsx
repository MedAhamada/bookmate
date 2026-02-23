import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Calendar, User, ArrowLeft } from 'lucide-react-native';
import { lightTheme } from '@/constants/theme';
import { LoanWithDetails } from '@/types/database';

type Props = {
  item: LoanWithDetails;
  isOverdue: boolean;
  onMarkReturned: (loanId: string, bookId: string) => void;
  theme: typeof lightTheme;
};

export function LoanCard({ item, isOverdue, onMarkReturned, theme }: Props) {
  const styles: Record<string, any> = createStyles(theme);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const statusColor =
    item.status === 'returned'
      ? theme.success
      : isOverdue
        ? theme.error
        : theme.warning;
  const statusLabel =
    item.status === 'returned'
      ? 'Retourné'
      : isOverdue
        ? 'En retard'
        : 'En cours';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.book.title}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + '20' },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {statusLabel}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.cardInfo}>
        <View style={styles.infoRow}>
          <User size={16} color={theme.textSecondary} />
          <Text style={styles.infoText}>{item.borrower.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Calendar size={16} color={theme.textSecondary} />
          <Text style={styles.infoText}>
            Prêté le {formatDate(item.loan_date)}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <ArrowLeft size={16} color={theme.textSecondary} />
          <Text
            style={[styles.infoText, isOverdue ? styles.overdueText : null]}
          >
            Retour prévu : {formatDate(item.expected_return_date)}
          </Text>
        </View>
      </View>
      {item.status === 'active' && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onMarkReturned(item.id, item.book_id)}
        >
          <Text style={styles.actionButtonText}>Marquer comme retourné</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: Platform.OS === 'ios' ? '#000' : undefined,
      shadowOffset: Platform.OS === 'ios' ? { width: 0, height: 2 } : undefined,
      shadowOpacity: Platform.OS === 'ios' ? 0.04 : undefined,
      shadowRadius: Platform.OS === 'ios' ? 8 : undefined,
      elevation: Platform.OS === 'android' ? 2 : undefined,
    },
    cardHeader: { marginBottom: 12 },
    cardTitleContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
    },
    cardTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600' as const,
      color: theme.text,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600' as const,
    },
    cardInfo: { gap: 8, marginBottom: 12 },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    infoText: { fontSize: 14, color: theme.textSecondary },
    overdueText: { color: theme.error, fontWeight: '600' as const },
    actionButton: {
      backgroundColor: theme.primary,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
    },
    actionButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600' as const,
    },
  });
