/**
 * ==========================================
 * BORROWINGS API FUNCTIONS
 * ==========================================
 */

import { apiClient } from '@/lib/apiClient';
import { Borrowing } from '@/types/database';

/**
 * Fetch all borrowings for the current user
 */
export const findBorrowings = async () => {
  const { data, error } = await apiClient.get<Borrowing[]>('/borrowings');
  return { data, error };
};

/**
 * Create a new borrowing
 */
export const createBorrowing = async (borrowingData: Partial<Borrowing>) => {
  const { data, error } = await apiClient.post<Borrowing>(
    '/borrowings',
    borrowingData as Record<string, unknown>,
  );
  return { data, error };
};

/**
 * Mark a borrowing as returned
 */
export const returnBorrowing = async (borrowingId: string) => {
  const { data, error } = await apiClient.post<Borrowing>(
    `/borrowings/${borrowingId}/return`,
  );
  return { data, error };
};

/**
 * Delete a borrowing
 */
export const deleteBorrowing = async (borrowingId: string) => {
  const { data, error } = await apiClient.delete<{ message: string }>(
    `/borrowings/${borrowingId}`,
  );
  return { data, error };
};
