import { apiClient } from '@/lib/apiClient';
import { Loan, LoanWithDetails } from '@/types/database';

export const findLoans = async () => {
  const { data, error } = await apiClient.get<Loan[]>('/loans');
  return { data, error };
};

export const findLoansWithDetails = async () => {
  const { data, error } = await apiClient.get<LoanWithDetails[]>(
    '/loans/with-details',
  );
  return { data, error };
};

export const findLoansByBook = async (bookId: string) => {
  const { data, error } = await apiClient.get<LoanWithDetails[]>(
    `/loans/with-details?book_id=${bookId}`,
  );
  return { data, error };
};

export const updateLoan = async (loanId: string, loanData: Partial<Loan>) => {
  const { data, error } = await apiClient.patch<Loan>(
    `/loans/${loanId}`,
    loanData as Record<string, unknown>,
  );
  return { data, error };
};

export const deleteLoan = async (loanId: string) => {
  const { data, error } = await apiClient.delete<{ message: string }>(
    `/loans/${loanId}`,
  );
  return { data, error };
};

export const createLoan = async (loanData: Partial<Loan>) => {
  const { data, error } = await apiClient.post<Loan>(
    '/loans',
    loanData as Record<string, unknown>,
  );
  return { data, error };
};

/**
 * Creates a new loan and updates the book status.
 * Delegates to the REST API which handles the book status update internally.
 */
export const createLoanWithBookUpdate = async (
  loanData: Partial<Loan>,
  _bookId: string,
) => {
  return createLoan(loanData);
};

/**
 * Marks a loan as returned and updates the book status.
 * Delegates to the REST API which handles the book status update internally.
 */
export const returnLoanWithBookUpdate = async (
  loanId: string,
  _bookId: string,
) => {
  const { data, error } = await apiClient.post<Loan>(`/loans/${loanId}/return`);
  return { data, error };
};
