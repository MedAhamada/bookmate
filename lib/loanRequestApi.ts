/**
 * ==========================================
 * LOAN REQUESTS API FUNCTIONS
 * ==========================================
 */

import { apiClient, ApiResponse } from '@/lib/apiClient';
import {
  LoanRequestWithDetails,
  LoanRequest,
  Book,
  Profile,
} from '@/types/database';

/**
 * Fetch loan requests received by the current user (as book owner)
 */
export const findReceivedLoanRequests = async () => {
  const { data, error } = await apiClient.get<LoanRequestWithDetails[]>(
    '/loan-requests/received',
  );
  return { data, error };
};

/**
 * Fetch loan requests sent by the current user
 */
export const findSentLoanRequests = async () => {
  const { data, error } = await apiClient.get<LoanRequestWithDetails[]>(
    '/loan-requests/sent',
  );
  return { data, error };
};

/**
 * Count pending received loan requests
 */
export const countPendingReceivedRequests = async (): Promise<number> => {
  const { data, error } = await apiClient.get<{ count: number }>(
    '/loan-requests/received/pending-count',
  );
  if (error || !data) return 0;
  return data.count ?? 0;
};

/**
 * Create a new loan request
 */
export const createLoanRequest = async (requestData: {
  owner_id: string;
  book_id: string;
  message?: string;
}) => {
  const { data, error } = await apiClient.post<LoanRequest>(
    '/loan-requests',
    requestData as Record<string, unknown>,
  );
  return { data, error };
};

/**
 * Accept a loan request.
 * The REST API handles: updating status, creating borrower and loan automatically.
 */
export const acceptLoanRequest = async (requestId: string) => {
  const { data, error } = await apiClient.post<LoanRequest>(
    `/loan-requests/${requestId}/accept`,
  );
  return { data, error };
};

/**
 * Reject a loan request
 */
export const rejectLoanRequest = async (requestId: string) => {
  const { data, error } = await apiClient.post<LoanRequest>(
    `/loan-requests/${requestId}/reject`,
  );
  return { data, error };
};

interface SearchBySecretCodeResult {
  profile: {
    user_id: string;
    first_name: string;
    last_name: string;
    avatar_url: string;
  };
  books: Book[];
}

/**
 * Find available books and owner profile by secret code
 */
export const findBySecretCode = async (
  code: string,
): Promise<ApiResponse<SearchBySecretCodeResult>> => {
  const { data, error } = await apiClient.get<SearchBySecretCodeResult>(
    `/loan-requests/search?secret_code=${encodeURIComponent(code.toUpperCase())}`,
  );
  return { data, error };
};

/**
 * Find available books by owner's secret code
 */
export const findBooksBySecretCode = async (code: string) => {
  const { data, error } = await findBySecretCode(code);
  return { data: data?.books ?? null, error };
};

/**
 * Find profile by secret code
 */
export const findProfileBySecretCode = async (
  code: string,
): Promise<ApiResponse<SearchBySecretCodeResult>> => {
  const { data, error } = await findBySecretCode(code);
  return { data, error };
};
