import { supabase } from './supabase';
import type { Book, IssuedRecord, ActivityLog } from '../data/store';

class DatabaseError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'DatabaseError';
  }
}

function handleSupabaseError(error: { message: string; code?: string }): never {
  const msg = error.message || 'An unexpected database error occurred';
  if (msg.includes('permission denied') || msg.includes('RLS')) {
    throw new DatabaseError('You do not have permission to perform this action.', error.code);
  }
  if (msg.includes('duplicate key')) {
    throw new DatabaseError('This record already exists.', error.code);
  }
  if (msg.includes('foreign key')) {
    throw new DatabaseError('This operation references data that no longer exists.', error.code);
  }
  if (msg.includes('violates check constraint')) {
    throw new DatabaseError('The data provided does not meet the required format.', error.code);
  }
  throw new DatabaseError('A database error occurred. Please try again.', error.code);
}

// ============================================================
// BOOKS
// ============================================================

export async function fetchBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('title', { ascending: true });

  if (error) handleSupabaseError(error);
  return (data || []).map(row => ({
    id: row.id,
    title: row.title,
    author: row.author,
    isbn: row.isbn,
    quantity: row.quantity,
    available: row.available,
    category: row.category,
    year: row.year,
  }));
}

export async function insertBook(book: Book): Promise<void> {
  const { error } = await supabase.from('books').insert({
    id: book.id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    quantity: book.quantity,
    available: book.available,
    category: book.category,
    year: book.year,
  });
  if (error) handleSupabaseError(error);
}

export async function updateBook(book: Book): Promise<void> {
  const { error } = await supabase
    .from('books')
    .update({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      quantity: book.quantity,
      available: book.available,
      category: book.category,
      year: book.year,
    })
    .eq('id', book.id);
  if (error) handleSupabaseError(error);
}

export async function deleteBook(bookId: string): Promise<void> {
  const { error } = await supabase.from('books').delete().eq('id', bookId);
  if (error) handleSupabaseError(error);
}

// ============================================================
// ISSUED RECORDS
// ============================================================

export async function fetchIssuedRecords(): Promise<IssuedRecord[]> {
  const { data, error } = await supabase
    .from('issued_records')
    .select('*')
    .order('issue_date', { ascending: false });

  if (error) handleSupabaseError(error);
  return (data || []).map(row => ({
    id: row.id,
    studentName: row.student_name,
    admissionNo: row.admission_no,
    classForm: row.class_form,
    bookId: row.book_id,
    bookTitle: row.book_title,
    issueDate: row.issue_date,
    dueDate: row.due_date,
    returnDate: row.return_date || undefined,
    status: row.status as 'active' | 'returned' | 'overdue',
    fine: row.fine || 0,
  }));
}

export async function insertIssuedRecord(record: IssuedRecord): Promise<void> {
  const { error } = await supabase.from('issued_records').insert({
    id: record.id,
    student_name: record.studentName,
    admission_no: record.admissionNo,
    class_form: record.classForm,
    book_id: record.bookId,
    book_title: record.bookTitle,
    issue_date: record.issueDate,
    due_date: record.dueDate,
    return_date: record.returnDate || null,
    status: record.status,
    fine: record.fine || 0,
  });
  if (error) handleSupabaseError(error);
}

export async function updateIssuedRecord(record: IssuedRecord): Promise<void> {
  const { error } = await supabase
    .from('issued_records')
    .update({
      student_name: record.studentName,
      admission_no: record.admissionNo,
      class_form: record.classForm,
      book_id: record.bookId,
      book_title: record.bookTitle,
      issue_date: record.issueDate,
      due_date: record.dueDate,
      return_date: record.returnDate || null,
      status: record.status,
      fine: record.fine || 0,
    })
    .eq('id', record.id);
  if (error) handleSupabaseError(error);
}

// ============================================================
// ACTIVITY LOG
// ============================================================

export async function fetchActivityLog(): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_log')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(50);

  if (error) handleSupabaseError(error);
  return (data || []).map(row => ({
    id: row.id,
    type: row.type as 'issue' | 'return' | 'add_book',
    description: row.description,
    timestamp: row.timestamp,
    studentName: row.student_name || undefined,
    bookTitle: row.book_title || undefined,
  }));
}

export async function insertActivityEntry(entry: ActivityLog): Promise<void> {
  const { error } = await supabase.from('activity_log').insert({
    id: entry.id,
    type: entry.type,
    description: entry.description,
    timestamp: entry.timestamp,
    student_name: entry.studentName || null,
    book_title: entry.bookTitle || null,
  });
  if (error) handleSupabaseError(error);
}

// ============================================================
// SEED CHECK
// ============================================================

export async function isDatabaseEmpty(): Promise<boolean> {
  const { count, error } = await supabase
    .from('books')
    .select('*', { count: 'exact', head: true });

  if (error) handleSupabaseError(error);
  return (count || 0) === 0;
}

// ============================================================
// BULK OPERATIONS
// ============================================================

export async function deleteAllBooks(): Promise<void> {
  const { error } = await supabase.from('books').delete().neq('id', '__none__');
  if (error) handleSupabaseError(error);
}

export async function deleteAllIssuedRecords(): Promise<void> {
  const { error } = await supabase.from('issued_records').delete().neq('id', '__none__');
  if (error) handleSupabaseError(error);
}

export async function deleteAllActivityLog(): Promise<void> {
  const { error } = await supabase.from('activity_log').delete().neq('id', '__none__');
  if (error) handleSupabaseError(error);
}
