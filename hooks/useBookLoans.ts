import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { LoanWithDetails } from '@/types/database';
import { findLoansByBook } from '@/lib/loanApi';

export function useBookLoans(bookId: string) {
  const [loans, setLoans] = useState<LoanWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: apiError } = await findLoansByBook(bookId);
    if (apiError) {
      setError(apiError.message);
    } else {
      setLoans(data ?? []);
    }
    setLoading(false);
  }, [bookId]);

  useFocusEffect(
    useCallback(() => {
      fetchLoans();
    }, [fetchLoans]),
  );

  return { loans, loading, error, refresh: fetchLoans };
}
