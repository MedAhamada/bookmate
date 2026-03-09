export type BookStatus = 'available' | 'borrowed';

export type LoanStatus = 'active' | 'returned' | 'overdue';

// New small enums for language and condition (store codes in DB)
export type BookLanguage = 'fr' | 'en' | 'ar';
export type BookCondition = 'new' | 'very_good' | 'good' | 'poor';

export interface Book {
  id: string;
  user_id: string;
  title: string;
  authors: string;
  isbn?: string;
  genre?: string;
  cover_image_url?: string;
  description?: string;
  status: BookStatus;
  // New fields
  language?: BookLanguage;
  condition?: BookCondition;
  copies?: number;
  page_count?: number;
  publisher?: string;
  publication_date?: string;
  added_date: string;
  created_at: string;
  updated_at: string;
}

export interface Borrower {
  id: string;
  user_id: string;
  name: string;
  email?: string;
  phone?: string;
  created_at: string;
}

export interface Loan {
  id: string;
  book_id: string;
  borrower_id: string;
  user_id: string;
  loan_date: string;
  expected_return_date: string;
  actual_return_date?: string;
  status: LoanStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface LoanWithDetails extends Loan {
  book: Book;
  borrower: Borrower;
}

export interface BookFormData {
  title: string;
  authors: string;
  isbn?: string;
  genre?: string;
  cover_image_url?: string;
  description?: string;
  // form fields for new features
  language?: BookLanguage;
  condition?: BookCondition;
  copies?: number;
  // additional fields from API
  publisher?: string;
  publishedDate?: string;
  pageCount?: number;
}

export interface BorrowerFormData {
  name: string;
  email?: string;
  phone?: string;
}

export interface LoanFormData {
  book_id: string;
  borrower_id: string;
  expected_return_date: string;
  notes?: string;
}

// ==========================================
// Loan Requests (inter-user)
// ==========================================

export type LoanRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface LoanRequest {
  id: string;
  requester_id: string;
  owner_id: string;
  book_id: string;
  status: LoanRequestStatus;
  message?: string;
  created_at: string;
  updated_at: string;
}

export interface LoanRequestWithDetails extends LoanRequest {
  book: Book;
  requester_profile: Profile;
}

// ==========================================
// Borrowings (books borrowed from others)
// ==========================================

export type BorrowingStatus = 'active' | 'returned';

export interface Borrowing {
  id: string;
  user_id: string;
  book_id: string;
  book_title: string;
  book_author?: string;
  lender_name: string;
  borrow_date: string;
  expected_return_date: string;
  actual_return_date?: string;
  status: BorrowingStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface BorrowingFormData {
  book_title: string;
  book_author?: string;
  lender_name: string;
  expected_return_date: string;
  notes?: string;
}

// Profile type for user secret code and profile information
export interface Profile {
  user_id: string;
  secret_code: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  karma_score: number;
  created_at: string;
}
