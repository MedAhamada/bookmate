/**
 * ==========================================
 * LOAN REQUESTS API FUNCTIONS
 * ==========================================
 */

import { supabase } from '@/lib/supabase';
import { LoanRequestWithDetails, Book, Profile } from '@/types/database';
import { createBorrower } from '@/lib/borrowerApi';
import { createLoanWithBookUpdate } from '@/lib/loanApi';

/**
 * Fetch loan requests received by the current user (as book owner)
 */
export const findReceivedLoanRequests = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('Not authenticated') };

  const { data, error } = await supabase
    .from('loan_requests')
    .select(
      `
      *,
      book:books(*)
    `,
    )
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false });

  if (error || !data) return { data, error };

  // Fetch requester profiles separately (profiles is not directly joinable via FK on loan_requests)
  const requesterIds = [...new Set(data.map((r: any) => r.requester_id))];
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select(
      'user_id, first_name, last_name, avatar_url, karma_score, secret_code, created_at',
    )
    .in('user_id', requesterIds);

  if (profilesError) return { data: null, error: profilesError };

  const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));

  const enriched: LoanRequestWithDetails[] = data.map((r: any) => ({
    ...r,
    book: r.book as Book,
    requester_profile: (profileMap.get(r.requester_id) || {}) as Profile,
  }));

  return { data: enriched, error: null };
};

/**
 * Fetch loan requests sent by the current user
 */
export const findSentLoanRequests = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('Not authenticated') };

  const { data, error } = await supabase
    .from('loan_requests')
    .select(
      `
      *,
      book:books(*)
    `,
    )
    .eq('requester_id', user.id)
    .order('created_at', { ascending: false });

  return { data, error };
};

/**
 * Count pending received loan requests
 */
export const countPendingReceivedRequests = async (): Promise<number> => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from('loan_requests')
    .select('*', { count: 'exact', head: true })
    .eq('owner_id', user.id)
    .eq('status', 'pending');

  if (error) return 0;
  return count ?? 0;
};

/**
 * Create a new loan request
 */
export const createLoanRequest = async (data: {
  owner_id: string;
  book_id: string;
  message?: string;
}) => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('Not authenticated') };

  const { data: result, error } = await supabase
    .from('loan_requests')
    .insert({
      requester_id: user.id,
      owner_id: data.owner_id,
      book_id: data.book_id,
      message: data.message || null,
      status: 'pending',
    })
    .select()
    .maybeSingle();

  return { data: result, error };
};

/**
 * Accept a loan request:
 * 1. Update status to 'accepted'
 * 2. Auto-create a Borrower from the requester's profile
 * 3. Auto-create a Loan via createLoanWithBookUpdate
 */
export const acceptLoanRequest = async (requestId: string) => {
  try {
    // 1. Fetch the request details
    const { data: request, error: fetchError } = await supabase
      .from('loan_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError || !request)
      throw fetchError || new Error('Request not found');

    // 2. Fetch requester profile to get name
    const { data: requesterProfile, error: profileError } = await supabase
      .from('profiles')
      .select('first_name, last_name')
      .eq('user_id', request.requester_id)
      .single();

    if (profileError) throw profileError;

    const profileData = requesterProfile as {
      first_name?: string;
      last_name?: string;
    } | null;
    const borrowerName =
      [profileData?.first_name, profileData?.last_name]
        .filter(Boolean)
        .join(' ') || 'Utilisateur inconnu';

    // 3. Update request status to accepted
    const { error: updateError } = await supabase
      .from('loan_requests')
      .update({ status: 'accepted' })
      .eq('id', requestId);

    if (updateError) throw updateError;

    // 4. Auto-create a Borrower
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: borrower, error: borrowerError } = await createBorrower({
      user_id: user.id,
      name: borrowerName,
    });

    if (borrowerError) throw borrowerError;

    // 5. Auto-create a Loan (14 days default return date)
    const expectedReturn = new Date();
    expectedReturn.setDate(expectedReturn.getDate() + 14);
    const expectedReturnStr = expectedReturn.toISOString().split('T')[0];

    const { error: loanError } = await createLoanWithBookUpdate(
      {
        book_id: request.book_id,
        borrower_id: borrower?.id || (borrower as any)?.id,
        user_id: user.id,
        loan_date: new Date().toISOString(),
        expected_return_date: expectedReturnStr,
        status: 'active',
        notes: `Demande de prêt acceptée de ${borrowerName}`,
      },
      request.book_id,
    );

    if (loanError) throw loanError;

    return { data: request, error: null };
  } catch (error) {
    return { data: null, error };
  }
};

/**
 * Reject a loan request
 */
export const rejectLoanRequest = async (requestId: string) => {
  const { data, error } = await supabase
    .from('loan_requests')
    .update({ status: 'rejected' })
    .eq('id', requestId)
    .select()
    .maybeSingle();

  return { data, error };
};

/**
 * Find available books by owner's secret code (RPC call)
 */
export const findBooksBySecretCode = async (code: string) => {
  const { data, error } = await supabase.rpc('find_books_by_secret_code', {
    p_code: code.toUpperCase(),
  });

  return { data: data as Book[] | null, error };
};

/**
 * Find profile by secret code (RPC call)
 */
export const findProfileBySecretCode = async (code: string) => {
  const { data, error } = await supabase.rpc('find_profile_by_secret_code', {
    p_code: code.toUpperCase(),
  });

  if (error) return { data: null, error };

  // RPC returns an array, get first result
  const profile = Array.isArray(data) && data.length > 0 ? data[0] : null;
  return {
    data: profile as {
      user_id: string;
      first_name: string;
      last_name: string;
      avatar_url: string;
    } | null,
    error: null,
  };
};
