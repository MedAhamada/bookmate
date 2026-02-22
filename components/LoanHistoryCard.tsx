import React from 'react';
import { View, Text, StyleSheet, TextStyle } from 'react-native';
import { User, Calendar, CheckCircle, Clock } from 'lucide-react-native';
import { Theme } from '@/constants/theme';

export interface LoanHistoryItem {
  id: string;
  borrowerName: string;
  loanDate: Date;
  returnDate?: Date;
  expectedReturnDate: Date;
  status: 'active' | 'returned' | 'overdue';
}

interface LoanHistoryCardProps {
  loan: LoanHistoryItem;
  theme: Theme;
}

export default function LoanHistoryCard({ loan, theme }: LoanHistoryCardProps) {
  const styles = createStyles(theme);

  const getStatusConfig = () => {
    switch (loan.status) {
      case 'returned':
        return {
          label: 'Retourné',
          color: theme.success,
          bgColor: theme.success + '20',
          icon: <CheckCircle size={14} color={theme.success} />,
        };
      case 'overdue':
        return {
          label: 'En retard',
          color: theme.error,
          bgColor: theme.error + '20',
          icon: <Clock size={14} color={theme.error} />,
        };
      case 'active':
      default:
        return {
          label: 'En cours',
          color: theme.warning,
          bgColor: theme.warning + '20',
          icon: <Clock size={14} color={theme.warning} />,
        };
    }
  };

  const statusConfig = getStatusConfig();

  const formatDate = (date: Date) =>
    date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.borrowerContainer}>
          <View style={styles.avatarContainer}>
            <User size={18} color={theme.primary} />
          </View>
          <Text style={styles.borrowerName as TextStyle}>
            {loan.borrowerName}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: statusConfig.bgColor },
          ]}
        >
          {statusConfig.icon}
          <Text
            style={[
              styles.statusText as TextStyle,
              { color: statusConfig.color },
            ]}
          >
            {statusConfig.label}
          </Text>
        </View>
      </View>

      <View style={styles.datesContainer}>
        <View style={styles.dateRow}>
          <Calendar size={14} color={theme.textTertiary} />
          <Text style={styles.dateLabel as TextStyle}>Prêté le</Text>
          <Text style={styles.dateValue as TextStyle}>
            {formatDate(loan.loanDate)}
          </Text>
        </View>

        {loan.returnDate ? (
          <View style={styles.dateRow}>
            <CheckCircle size={14} color={theme.success} />
            <Text style={styles.dateLabel as TextStyle}>Retourné le</Text>
            <Text style={styles.dateValue as TextStyle}>
              {formatDate(loan.returnDate)}
            </Text>
          </View>
        ) : (
          <View style={styles.dateRow}>
            <Clock
              size={14}
              color={
                loan.status === 'overdue' ? theme.error : theme.textTertiary
              }
            />
            <Text style={styles.dateLabel as TextStyle}>Retour prévu</Text>
            <Text
              style={[
                styles.dateValue as TextStyle,
                loan.status === 'overdue' && { color: theme.error },
              ]}
            >
              {formatDate(loan.expectedReturnDate)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    borrowerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    avatarContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.primary + '20',
      justifyContent: 'center',
      alignItems: 'center',
    },
    borrowerName: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.text,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
    },
    datesContainer: {
      gap: 8,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    dateLabel: {
      fontSize: 13,
      color: theme.textTertiary,
      flex: 1,
    },
    dateValue: {
      fontSize: 13,
      fontWeight: '500',
      color: theme.text,
    },
  });
