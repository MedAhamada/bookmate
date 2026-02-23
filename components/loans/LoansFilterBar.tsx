import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StyleProp,
} from 'react-native';
import { Inbox, Send } from 'lucide-react-native';
import { lightTheme } from '@/constants/theme';
import { MainTab, LoanFilter, RequestSubTab } from '@/types/loans';
import {
  LoanWithDetails,
  Borrowing,
  LoanRequestWithDetails,
} from '@/types/database';

type Props = {
  mainTab: MainTab;
  loans: LoanWithDetails[];
  loanFilter: LoanFilter;
  setLoanFilter: (f: LoanFilter) => void;
  borrowings: Borrowing[];
  borrowingFilter: LoanFilter;
  setBorrowingFilter: (f: LoanFilter) => void;
  receivedRequests: LoanRequestWithDetails[];
  sentRequests: any[];
  requestSubTab: RequestSubTab;
  setRequestSubTab: (t: RequestSubTab) => void;
  theme: typeof lightTheme;
};

export function LoansFilterBar({
  mainTab,
  loans,
  loanFilter,
  setLoanFilter,
  borrowings,
  borrowingFilter,
  setBorrowingFilter,
  receivedRequests,
  sentRequests,
  requestSubTab,
  setRequestSubTab,
  theme,
}: Props) {
  const styles: StyleProp<any> = createStyles(theme);

  function FilterChip({
    value,
    label,
    count,
    current,
    onPress,
    icon,
  }: {
    value: string;
    label: string;
    count: number;
    current: string;
    onPress: () => void;
    icon?: React.ReactNode;
  }) {
    const isActive = current === value;
    return (
      <TouchableOpacity
        style={[styles.filterButton, isActive && styles.filterButtonActive]}
        onPress={onPress}
      >
        <View style={styles.filterContent}>
          {icon}
          <Text
            style={[
              styles.filterButtonText,
              isActive ? styles.filterButtonTextActive : null,
            ]}
          >
            {label}
          </Text>
          <View
            style={[
              styles.filterCount,
              isActive ? styles.filterCountActive : null,
            ]}
          >
            <Text
              style={[
                styles.filterCountText,
                isActive ? styles.filterCountTextActive : null,
              ]}
            >
              {count}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  if (mainTab === 'lent') {
    return (
      <View style={styles.filterContainer}>
        <FilterChip
          value="active"
          label="En cours"
          count={loans.filter((l) => l.status === 'active').length}
          current={loanFilter}
          onPress={() => setLoanFilter('active')}
        />
        <FilterChip
          value="returned"
          label="Retournés"
          count={loans.filter((l) => l.status === 'returned').length}
          current={loanFilter}
          onPress={() => setLoanFilter('returned')}
        />
        <FilterChip
          value="all"
          label="Tous"
          count={loans.length}
          current={loanFilter}
          onPress={() => setLoanFilter('all')}
        />
      </View>
    );
  }

  if (mainTab === 'borrowed') {
    return (
      <View style={styles.filterContainer}>
        <FilterChip
          value="active"
          label="En cours"
          count={borrowings.filter((b) => b.status === 'active').length}
          current={borrowingFilter}
          onPress={() => setBorrowingFilter('active')}
        />
        <FilterChip
          value="returned"
          label="Rendus"
          count={borrowings.filter((b) => b.status === 'returned').length}
          current={borrowingFilter}
          onPress={() => setBorrowingFilter('returned')}
        />
        <FilterChip
          value="all"
          label="Tous"
          count={borrowings.length}
          current={borrowingFilter}
          onPress={() => setBorrowingFilter('all')}
        />
      </View>
    );
  }

  const receivedPendingCount = receivedRequests.filter(
    (r) => r.status === 'pending',
  ).length;
  return (
    <View style={styles.filterContainer}>
      <FilterChip
        value="received"
        label="Reçues"
        count={receivedRequests.length}
        current={requestSubTab}
        onPress={() => setRequestSubTab('received')}
        icon={
          <Inbox
            size={14}
            color={
              requestSubTab === 'received' ? theme.primary : theme.textSecondary
            }
          />
        }
      />
      {receivedPendingCount > 0 && requestSubTab !== 'received' && (
        <View style={styles.miniDot} />
      )}
      <FilterChip
        value="sent"
        label="Envoyées"
        count={sentRequests.length}
        current={requestSubTab}
        onPress={() => setRequestSubTab('sent')}
        icon={
          <Send
            size={14}
            color={
              requestSubTab === 'sent' ? theme.primary : theme.textSecondary
            }
          />
        }
      />
    </View>
  );
}

const createStyles = (theme: typeof lightTheme) =>
  StyleSheet.create({
    filterContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingTop: 14,
      marginBottom: 12,
      gap: 8,
      alignItems: 'center',
    },
    filterButton: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: theme.surface,
      borderWidth: 1.5,
      borderColor: theme.border,
    },
    filterButtonActive: {
      backgroundColor: theme.primary + '12',
      borderColor: theme.primary,
    },
    filterButtonText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '500' as const,
    },
    filterButtonTextActive: {
      color: theme.primary,
      fontWeight: '600' as const,
    },
    filterContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    filterCount: {
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: theme.border,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 5,
    },
    filterCountActive: {
      backgroundColor: theme.primary + '25',
    },
    filterCountText: {
      fontSize: 11,
      fontWeight: '600' as const,
      color: theme.textSecondary,
    },
    filterCountTextActive: {
      color: theme.primary,
    },
    miniDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.error,
    },
  });
