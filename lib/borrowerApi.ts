/**
 * ==========================================
 * BORROWERS API FUNCTIONS
 * ==========================================
 */

import { apiClient } from '@/lib/apiClient';
import { Borrower } from '@/types/database';

export const findBorrowers = async () => {
  const { data, error } = await apiClient.get<Borrower[]>('/borrowers');
  return { data, error };
};

export const createBorrower = async (borrowerData: Partial<Borrower>) => {
  const { data, error } = await apiClient.post<Borrower>(
    '/borrowers',
    borrowerData as Record<string, unknown>,
  );
  return { data, error };
};
