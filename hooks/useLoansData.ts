import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  LoanWithDetails,
  Borrowing,
  LoanRequestWithDetails,
} from '@/types/database';
import {
  findLoansWithDetails,
  returnLoanWithBookUpdate,
  findBorrowings,
  returnBorrowing,
  findReceivedLoanRequests,
  findSentLoanRequests,
  acceptLoanRequest,
  rejectLoanRequest,
  countPendingReceivedRequests,
} from '@/lib/api';
import { LoanFilter } from '@/types/loans';
import {
  MOCK_LOANS,
  MOCK_BORROWINGS,
  MOCK_RECEIVED_REQUESTS,
  MOCK_SENT_REQUESTS,
} from '@/data-example/mockLoansData';

// ─────────────────────────────────────────────────────────────────────────────
// 🚧  MODE DÉMO — mettre à false pour utiliser les vraies données Supabase
const USE_MOCK_DATA = false;
// ─────────────────────────────────────────────────────────────────────────────

export function useLoansData() {
  // Lent (prêtés) state
  const [loans, setLoans] = useState<LoanWithDetails[]>([]);
  const [loanFilter, setLoanFilter] = useState<LoanFilter>('active');
  const [loadingLoans, setLoadingLoans] = useState(true);

  // Borrowed (empruntés) state
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [borrowingFilter, setBorrowingFilter] = useState<LoanFilter>('active');
  const [loadingBorrowings, setLoadingBorrowings] = useState(true);

  // Requests (demandes) state
  const [receivedRequests, setReceivedRequests] = useState<
    LoanRequestWithDetails[]
  >([]);
  const [sentRequests, setSentRequests] = useState<LoanRequestWithDetails[]>(
    [],
  );
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);

  // Shared
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, []),
  );

  const fetchAll = async () => {
    if (USE_MOCK_DATA) {
      setLoans(MOCK_LOANS);
      setBorrowings(MOCK_BORROWINGS);
      setReceivedRequests(MOCK_RECEIVED_REQUESTS);
      setSentRequests(
        MOCK_SENT_REQUESTS as unknown as LoanRequestWithDetails[],
      );
      setPendingCount(
        MOCK_RECEIVED_REQUESTS.filter((r) => r.status === 'pending').length,
      );
      setLoadingLoans(false);
      setLoadingBorrowings(false);
      setLoadingRequests(false);
      return;
    }
    await Promise.all([fetchLoans(), fetchBorrowings(), fetchRequests()]);
  };

  const fetchLoans = async () => {
    try {
      const { data, error } = await findLoansWithDetails();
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
      setLoadingLoans(false);
    }
  };

  const fetchBorrowings = async () => {
    try {
      const { data, error } = await findBorrowings();
      if (error) throw error;
      setBorrowings(data || []);
    } catch (error) {
      console.error('Error fetching borrowings:', error);
    } finally {
      setLoadingBorrowings(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const receivedRes = await findReceivedLoanRequests();
      const sentRes = await findSentLoanRequests();
      const pendingCountValue = await countPendingReceivedRequests();
      if (!receivedRes.error) setReceivedRequests(receivedRes.data || []);
      if (!sentRes.error) setSentRequests(sentRes.data || []);
      setPendingCount(pendingCountValue);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  };

  // ── Loans handlers ──────────────────────────────────────────────────────────
  const markLoanAsReturned = async (loanId: string, bookId: string) => {
    try {
      const { error } = await returnLoanWithBookUpdate(loanId, bookId);
      if (error) throw error;
      fetchLoans();
    } catch (error) {
      console.error('Error marking loan as returned:', error);
    }
  };

  const getFilteredLoans = () => {
    if (loanFilter === 'all') return loans;
    return loans.filter((loan) => loan.status === loanFilter);
  };

  const isLoanOverdue = (loan: LoanWithDetails) => {
    if (loan.status !== 'active') return false;
    return new Date(loan.expected_return_date) < new Date();
  };

  // ── Borrowings handlers ──────────────────────────────────────────────────────
  const markBorrowingReturned = async (borrowingId: string) => {
    try {
      const { error } = await returnBorrowing(borrowingId);
      if (error) throw error;
      fetchBorrowings();
    } catch (error) {
      console.error('Error marking borrowing as returned:', error);
    }
  };

  const getFilteredBorrowings = () => {
    if (borrowingFilter === 'all') return borrowings;
    return borrowings.filter((b) => b.status === borrowingFilter);
  };

  const isBorrowingOverdue = (b: Borrowing) => {
    if (b.status !== 'active') return false;
    return new Date(b.expected_return_date) < new Date();
  };

  // ── Requests handlers ────────────────────────────────────────────────────────
  const handleAcceptRequest = async (requestId: string) => {
    Alert.alert(
      'Accepter la demande',
      'Voulez-vous accepter cette demande de prêt ? Un prêt sera automatiquement créé.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Accepter',
          onPress: async () => {
            try {
              const { error } = await acceptLoanRequest(requestId);
              if (error) throw error;
              Alert.alert(
                'Succès',
                'La demande a été acceptée et le prêt a été créé.',
              );
              fetchRequests();
              fetchLoans();
            } catch (error: any) {
              Alert.alert('Erreur', error.message || 'Une erreur est survenue');
            }
          },
        },
      ],
    );
  };

  const handleRejectRequest = async (requestId: string) => {
    Alert.alert(
      'Refuser la demande',
      'Voulez-vous refuser cette demande de prêt ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Refuser',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await rejectLoanRequest(requestId);
              if (error) throw error;
              fetchRequests();
            } catch (error: any) {
              Alert.alert('Erreur', error.message || 'Une erreur est survenue');
            }
          },
        },
      ],
    );
  };

  return {
    // Loans
    loans,
    loanFilter,
    setLoanFilter,
    loadingLoans,
    getFilteredLoans,
    isLoanOverdue,
    markLoanAsReturned,
    // Borrowings
    borrowings,
    borrowingFilter,
    setBorrowingFilter,
    loadingBorrowings,
    getFilteredBorrowings,
    isBorrowingOverdue,
    markBorrowingReturned,
    // Requests
    receivedRequests,
    sentRequests,
    loadingRequests,
    pendingCount,
    handleAcceptRequest,
    handleRejectRequest,
    // Shared
    refreshing,
    onRefresh,
  };
}
