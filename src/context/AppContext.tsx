import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  Book,
  IssuedRecord,
  ActivityLog,
} from '../data/store';
import { sanitizeInput, calculateFine, getTodayStr, generateId, loadFromStorage, saveToStorage } from '../utils/storage';
import { useAuth } from '../hooks/useAuth';
import {
  fetchBooks,
  insertBook,
  updateBook as dbUpdateBook,
  deleteBook as dbDeleteBook,
  fetchIssuedRecords,
  insertIssuedRecord,
  updateIssuedRecord,
  fetchActivityLog,
  insertActivityEntry,
  isDatabaseEmpty,
} from '../lib/db';
import {
  initialBooks as seedBooks,
  initialIssuedRecords as seedRecords,
  initialActivityLog as seedActivity,
} from '../data/store';

type Theme = 'light' | 'dark';

const MAX_BORROW_LIMIT = 2;
const MAX_ACTIVITY_LOG = 50;

interface AppContextType {
  theme: Theme;
  toggleTheme: () => void;

  isAuthenticated: boolean;
  user: ReturnType<typeof useAuth>['user'];
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  signUp: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  loginAttemptsRemaining: number;
  isLocked: boolean;

  books: Book[];
  issuedRecords: IssuedRecord[];
  activityLog: ActivityLog[];

  addBook: (book: Omit<Book, 'id'>) => Promise<void>;
  issueBook: (record: Omit<IssuedRecord, 'id' | 'status' | 'fine'>) => Promise<{ success: boolean; message: string }>;
  returnBook: (recordId: string) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  updateBook: (book: Book) => Promise<void>;

  totalBooks: number;
  availableBooks: number;
  issuedBooksCount: number;
  studentsWithBooks: number;

  dataLoading: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading, signIn, signUp: supabaseSignUp, signOut } = useAuth();
  const [theme, setTheme] = useState<Theme>(() => loadFromStorage<Theme>('bims_theme', 'light'));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [issuedRecords, setIssuedRecords] = useState<IssuedRecord[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);

  useEffect(() => { saveToStorage('bims_theme', theme); }, [theme]);

  // Sync auth state from Supabase
  useEffect(() => {
    if (!authLoading) {
      setIsAuthenticated(!!user);
      if (!user) {
        setBooks([]);
        setIssuedRecords([]);
        setActivityLog([]);
        setDataLoading(false);
      }
    }
  }, [user, authLoading]);

  // Load data from Supabase when authenticated
  useEffect(() => {
    if (!user) return;

    async function loadData() {
      setDataLoading(true);
      try {
        // Check if DB is empty — seed if so
        const empty = await isDatabaseEmpty();
        if (empty) {
          for (const book of seedBooks) {
            await insertBook(book);
          }
          for (const record of seedRecords) {
            await insertIssuedRecord(record);
          }
          for (const entry of seedActivity) {
            await insertActivityEntry(entry);
          }
        }

        const [b, r, a] = await Promise.all([fetchBooks(), fetchIssuedRecords(), fetchActivityLog()]);
        setBooks(b);
        setIssuedRecords(r);
        setActivityLog(a);
      } catch (err) {
        console.error('Failed to load data from Supabase:', err);
      } finally {
        setDataLoading(false);
      }
    }

    loadData();
  }, [user]);

  // Auto-mark overdue on load
  useEffect(() => {
    if (dataLoading || !user) return;
    const today = getTodayStr();
    const needsUpdate = issuedRecords.filter(
      r => r.status === 'active' && r.dueDate < today
    );
    if (needsUpdate.length === 0) return;

    const updated = issuedRecords.map(r => {
      if (r.status === 'active' && r.dueDate < today) {
        return { ...r, status: 'overdue' as const };
      }
      return r;
    });
    setIssuedRecords(updated);

    // Persist overdue changes to Supabase in background
    needsUpdate.forEach(r => {
      updateIssuedRecord({ ...r, status: 'overdue' }).catch(console.error);
    });
  }, [dataLoading, user, issuedRecords]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const isLocked = lockoutUntil > Date.now();
  const loginAttemptsRemaining = Math.max(0, 5 - loginAttempts);

  const login = useCallback(
    async (email: string, password: string) => {
      if (isLocked) {
        const remainingMin = Math.ceil((lockoutUntil - Date.now()) / 60000);
        return { success: false, message: `Account locked. Try again in ${remainingMin} min.` };
      }

      const { error } = await signIn(email, password);
      if (error) {
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        if (newAttempts >= 5) {
          setLockoutUntil(Date.now() + 5 * 60 * 1000);
          return { success: false, message: 'Account locked for 5 minutes due to too many failed attempts.' };
        }
        return { success: false, message: `${error.message} ${5 - newAttempts} attempts remaining.` };
      }

      setLoginAttempts(0);
      return { success: true, message: 'Login successful' };
    },
    [loginAttempts, isLocked, lockoutUntil, signIn]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabaseSignUp(email, password);
      if (error) {
        return { success: false, message: error.message };
      }
      return { success: true, message: 'Account created. Check your email to confirm.' };
    },
    [supabaseSignUp]
  );

  const logout = useCallback(async () => {
    await signOut();
    setIsAuthenticated(false);
  }, [signOut]);

  const addBook = useCallback(
    async (bookData: Omit<Book, 'id'>) => {
      const newBook: Book = {
        ...bookData,
        title: sanitizeInput(bookData.title),
        author: sanitizeInput(bookData.author),
        isbn: sanitizeInput(bookData.isbn),
        id: generateId('b'),
      };

      await insertBook(newBook);
      setBooks(prev => [...prev, newBook]);

      const log: ActivityLog = {
        id: generateId('a'),
        type: 'add_book',
        description: `New book added: "${newBook.title}" by ${newBook.author}`,
        timestamp: new Date().toISOString(),
        bookTitle: newBook.title,
      };
      await insertActivityEntry(log);
      setActivityLog(prev => [log, ...prev].slice(0, MAX_ACTIVITY_LOG));
    },
    []
  );

  const updateBookFn = useCallback(
    async (updatedBook: Book) => {
      const clean: Book = {
        ...updatedBook,
        title: sanitizeInput(updatedBook.title),
        author: sanitizeInput(updatedBook.author),
        isbn: sanitizeInput(updatedBook.isbn),
      };
      await dbUpdateBook(clean);
      setBooks(prev => prev.map(b => (b.id === clean.id ? clean : b)));
    },
    []
  );

  const deleteBookFn = useCallback(
    async (bookId: string) => {
      await dbDeleteBook(bookId);
      setBooks(prev => prev.filter(b => b.id !== bookId));
    },
    []
  );

  const issueBook = useCallback(
    async (recordData: Omit<IssuedRecord, 'id' | 'status' | 'fine'>): Promise<{ success: boolean; message: string }> => {
      const book = books.find(b => b.id === recordData.bookId);
      if (!book || book.available <= 0) {
        return { success: false, message: 'Selected book is not available.' };
      }

      const activeBorrows = issuedRecords.filter(
        r => r.admissionNo === recordData.admissionNo && r.status === 'active'
      ).length;
      if (activeBorrows >= MAX_BORROW_LIMIT) {
        return {
          success: false,
          message: `Student has reached the maximum borrow limit (${MAX_BORROW_LIMIT} books).`,
        };
      }

      const newRecord: IssuedRecord = {
        ...recordData,
        studentName: sanitizeInput(recordData.studentName),
        admissionNo: sanitizeInput(recordData.admissionNo),
        bookTitle: sanitizeInput(recordData.bookTitle),
        id: generateId('r'),
        status: 'active',
        fine: 0,
      };

      await insertIssuedRecord(newRecord);
      setIssuedRecords(prev => [newRecord, ...prev]);

      const updatedBook = { ...book, available: book.available - 1 };
      await dbUpdateBook(updatedBook);
      setBooks(prev => prev.map(b => (b.id === book.id ? updatedBook : b)));

      const log: ActivityLog = {
        id: generateId('a'),
        type: 'issue',
        description: `Book issued to ${newRecord.studentName} (${newRecord.classForm})`,
        timestamp: new Date().toISOString(),
        studentName: newRecord.studentName,
        bookTitle: newRecord.bookTitle,
      };
      await insertActivityEntry(log);
      setActivityLog(prev => [log, ...prev].slice(0, MAX_ACTIVITY_LOG));

      return { success: true, message: 'Book issued successfully.' };
    },
    [books, issuedRecords]
  );

  const returnBook = useCallback(
    async (recordId: string) => {
      const record = issuedRecords.find(r => r.id === recordId);
      if (!record) return;

      const returnDate = getTodayStr();
      const fine = record.status === 'overdue' ? calculateFine(record.dueDate, returnDate) : 0;
      const updated: IssuedRecord = { ...record, status: 'returned', returnDate, fine };

      await updateIssuedRecord(updated);
      setIssuedRecords(prev => prev.map(r => (r.id === recordId ? updated : r)));

      const book = books.find(b => b.id === record.bookId);
      if (book) {
        const updatedBook = { ...book, available: book.available + 1 };
        await dbUpdateBook(updatedBook);
        setBooks(prev => prev.map(b => (b.id === book.id ? updatedBook : b)));
      }

      const fineMsg = fine > 0 ? ` Fine: KES ${fine}.` : '';
      const log: ActivityLog = {
        id: generateId('a'),
        type: 'return',
        description: `Book returned by ${record.studentName} (${record.classForm}).${fineMsg}`,
        timestamp: new Date().toISOString(),
        studentName: record.studentName,
        bookTitle: record.bookTitle,
      };
      await insertActivityEntry(log);
      setActivityLog(prev => [log, ...prev].slice(0, MAX_ACTIVITY_LOG));
    },
    [books, issuedRecords]
  );

  const totalBooks = books.reduce((sum, b) => sum + b.quantity, 0);
  const availableBooks = books.reduce((sum, b) => sum + b.available, 0);
  const issuedBooksCount = issuedRecords.filter(r => r.status !== 'returned').length;
  const studentsWithBooks = new Set(
    issuedRecords.filter(r => r.status !== 'returned').map(r => r.admissionNo)
  ).size;

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        isAuthenticated,
        user,
        login,
        signUp,
        logout,
        loginAttemptsRemaining,
        isLocked,
        books,
        issuedRecords,
        activityLog,
        addBook,
        issueBook,
        returnBook,
        deleteBook: deleteBookFn,
        updateBook: updateBookFn,
        totalBooks,
        availableBooks,
        issuedBooksCount,
        studentsWithBooks,
        dataLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
