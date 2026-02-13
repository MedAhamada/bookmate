import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator, StyleProp
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { lightTheme, darkTheme } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { LoanWithDetails } from '@/types/database';
import { Plus, Calendar, User, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

export default function LoansScreen() {
  const { colorScheme } = useAuth();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const styles: Record<string, StyleProp<any>> = createStyles(theme);
  const router = useRouter();

  const [loans, setLoans] = useState<LoanWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'active' | 'returned' | 'all'>('active');

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const { data, error } = await supabase
        .from('loans')
        .select(`
          *,
          book:books(*),
          borrower:borrowers(*)
        `)
        .order('loan_date', { ascending: false });

      if (error) throw error;

      const loansWithDetails = (data || []).map((loan: any) => ({
        ...loan,
        book: loan.book,
        borrower: loan.borrower,
      })) as LoanWithDetails[];

      setLoans(loansWithDetails);
    } catch (error) {
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLoans();
  };

  const markAsReturned = async (loanId: string, bookId: string) => {
    try {
      const { error: loanError } = await supabase
        .from('loans')
        .update({
          status: 'returned',
          actual_return_date: new Date().toISOString(),
        })
        .eq('id', loanId);

      if (loanError) throw loanError;

      const { error: bookError } = await supabase
        .from('books')
        .update({ status: 'available' })
        .eq('id', bookId);

      if (bookError) throw bookError;

      fetchLoans();
    } catch (error) {
      console.error('Error marking loan as returned:', error);
    }
  };

  const getFilteredLoans = () => {
    if (filter === 'all') return loans;
    return loans.filter((loan) => loan.status === filter);
  };

  const isOverdue = (loan: LoanWithDetails) => {
    if (loan.status !== 'active') return false;
    const expectedDate = new Date(loan.expected_return_date);
    const today = new Date();
    return expectedDate < today;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderLoan = ({ item }: { item: LoanWithDetails }) => {
    const overdue = isOverdue(item);

    return (
      <View style={styles.loanCard}>
        <View style={styles.loanHeader}>
          <View style={styles.loanTitleContainer}>
            <Text style={styles.bookTitle} numberOfLines={1}>
              {item.book.title}
            </Text>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    item.status === 'returned'
                      ? theme.success + '20'
                      : overdue
                      ? theme.error + '20'
                      : theme.warning + '20',
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      item.status === 'returned'
                        ? theme.success
                        : overdue
                        ? theme.error
                        : theme.warning,
                  },
                ]}
              >
                {item.status === 'returned' ? 'Retourné' : overdue ? 'En retard' : 'En cours'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.loanInfo}>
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
            <Text style={[styles.infoText, overdue && styles.overdueText]}>
              Retour prévu: {formatDate(item.expected_return_date)}
            </Text>
          </View>
        </View>

        {item.status === 'active' && (
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => markAsReturned(item.id, item.book_id)}
          >
            <Text style={styles.returnButtonText}>Marquer comme retourné</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Calendar size={64} color={theme.textTertiary} />
      <Text style={styles.emptyTitle}>Aucun prêt</Text>
      <Text style={styles.emptySubtitle}>
        {filter === 'active'
          ? 'Vous n\'avez aucun prêt en cours'
          : filter === 'returned'
          ? 'Aucun livre n\'a été retourné'
          : 'Commencez par prêter des livres'}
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

  const filteredLoans = getFilteredLoans();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom'] as Edge[]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Prêts</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/loan/add')}
        >
          <Plus size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'active' && styles.filterButtonActive]}
          onPress={() => setFilter('active')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'active' && styles.filterButtonTextActive,
            ]}
          >
            En cours ({loans.filter((l) => l.status === 'active').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'returned' && styles.filterButtonActive]}
          onPress={() => setFilter('returned')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'returned' && styles.filterButtonTextActive,
            ]}
          >
            Retournés ({loans.filter((l) => l.status === 'returned').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'all' && styles.filterButtonTextActive,
            ]}
          >
            Tous ({loans.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredLoans}
        renderItem={renderLoan}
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
    loanCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    loanHeader: {
      marginBottom: 12,
    },
    loanTitleContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
    },
    bookTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
    },
    loanInfo: {
      gap: 8,
      marginBottom: 12,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    infoText: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    overdueText: {
      color: theme.error,
      fontWeight: '600',
    },
    returnButton: {
      backgroundColor: theme.primary,
      paddingVertical: 10,
      borderRadius: 8,
      alignItems: 'center',
    },
    returnButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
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
