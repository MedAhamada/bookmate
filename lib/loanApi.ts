import { supabase } from '@/lib/supabase';
import { Book, Loan } from '@/types/database';
import { updateBook, findBook } from '@/lib/bookApi';

export const findLoans = async () => {
  const { data, error } = await supabase
    .from('loans')
    .select(`*`)
    .order('loan_date', { ascending: false });
  return { data, error };
};

export const findLoansWithDetails = async () => {
  const { data, error } = await supabase
    .from('loans')
    .select(
      `
          *,
          book:books(*),
          borrower:borrowers(*)
        `,
    )
    .order('loan_date', { ascending: false });

  return { data, error };
};

export const updateLoan = async (loanId: string, loanData: Partial<Loan>) => {
  const { data, error } = await supabase
    .from('loans')
    .update({ ...loanData })
    .eq('id', loanId)
    .maybeSingle();

  return { data, error };
};

export const deleteLoan = async (loanId: string) => {
  const { data, error } = await supabase
    .from('loans')
    .delete()
    .eq('id', loanId);

  return { data, error };
};

export const createLoan = async (loanData: Partial<Loan>) => {
  const { data, error } = await supabase
    .from('loans')
    .insert({ ...loanData })
    .maybeSingle();

  return { data, error };
};

/**
 * Creates a new loan and updates the book status to 'borrowed'
 * Centralized logic for the common operation of creating a loan with book status update
 */
export const createLoanWithBookUpdate = async (
  loanData: Partial<Loan>,
  bookId: string,
) => {
  try {
    // Create the loan
    const { data: loanData_response, error: loanError } =
      await createLoan(loanData);
    if (loanError) throw loanError;

    // Recompute active loans for the book and set book status according to copies (Option A)
    const { data: activeLoans, error: countError } = await supabase
      .from('loans')
      .select('id', { count: 'exact', head: false })
      .eq('book_id', bookId)
      .eq('status', 'active');
    if (countError) throw countError;

    // Get book to know copies (fallback to 1)
    const { data: bookData, error: bookFetchError } = await findBook(bookId);
    if (bookFetchError) throw bookFetchError;
    const copies =
      bookData && typeof (bookData as Book).copies === 'number'
        ? (bookData as Book).copies!
        : 1;

    const activeCount = Array.isArray(activeLoans) ? activeLoans.length : 0;
    const newStatus: Book['status'] =
      activeCount >= copies ? 'borrowed' : 'available';

    const { error: bookError } = await updateBook(bookId, {
      status: newStatus,
    } as Partial<Book>);
    if (bookError) throw bookError;

    return { data: loanData_response, error: null };
  } catch (error) {
    return { data: null, error };
  }
};

/**
 * Marks a loan as returned and updates the book status to 'available'
 * Centralized logic for the common operation of marking loan as returned
 */
export const returnLoanWithBookUpdate = async (
  loanId: string,
  bookId: string,
) => {
  try {
    // Mark loan as returned
    const { data: updatedLoan, error: loanError } = await updateLoan(loanId, {
      status: 'returned',
      actual_return_date: new Date().toISOString(),
    } as Partial<Loan>);
    if (loanError) throw loanError;

    // Recompute active loans for the book and set status depending on copies
    const { data: activeLoans, error: countError } = await supabase
      .from('loans')
      .select('id', { count: 'exact', head: false })
      .eq('book_id', bookId)
      .eq('status', 'active');
    if (countError) throw countError;

    const { data: bookData, error: bookFetchError } = await findBook(bookId);
    if (bookFetchError) throw bookFetchError;
    const copies =
      bookData && typeof (bookData as Book).copies === 'number'
        ? (bookData as Book).copies!
        : 1;
    const activeCount = Array.isArray(activeLoans) ? activeLoans.length : 0;
    const newStatus: Book['status'] =
      activeCount >= copies ? 'borrowed' : 'available';

    const { error: bookError } = await updateBook(bookId, {
      status: newStatus,
    } as Partial<Book>);
    if (bookError) throw bookError;

    return { data: updatedLoan, error: null };
  } catch (error) {
    return { data: null, error };
  }
};
