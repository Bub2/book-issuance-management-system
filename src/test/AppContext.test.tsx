import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import React, { useState, useCallback } from 'react';
import { AppProvider, useApp } from '../context/AppContext';
import { initialBooks, initialIssuedRecords, initialActivityLog } from '../data/store';
import type { Book, IssuedRecord, ActivityLog } from '../data/store';

let mockBooks: Book[] = [];
let mockRecords: IssuedRecord[] = [];
let mockActivity: ActivityLog[] = [];

vi.mock('../lib/supabase', () => ({
  supabase: {},
  isSupabaseConfigured: true,
}));

vi.mock('../lib/db', () => ({
  fetchBooks: vi.fn(async () => mockBooks),
  insertBook: vi.fn(async (book: Book) => { mockBooks = [...mockBooks, book]; }),
  updateBook: vi.fn(async (book: Book) => { mockBooks = mockBooks.map(b => b.id === book.id ? book : b); }),
  deleteBook: vi.fn(async (id: string) => { mockBooks = mockBooks.filter(b => b.id !== id); }),
  fetchIssuedRecords: vi.fn(async () => mockRecords),
  insertIssuedRecord: vi.fn(async (r: IssuedRecord) => { mockRecords = [...mockRecords, r]; }),
  updateIssuedRecord: vi.fn(async (r: IssuedRecord) => { mockRecords = mockRecords.map(rec => rec.id === r.id ? r : rec); }),
  fetchActivityLog: vi.fn(async () => mockActivity),
  insertActivityEntry: vi.fn(async (e: ActivityLog) => { mockActivity = [e, ...mockActivity]; }),
  isDatabaseEmpty: vi.fn(async () => false),
}));

vi.mock('../hooks/useAuth', () => {
  return {
    useAuth: () => {
      const [user, setUser] = useState<{ email: string } | null>(null);

      const signIn = useCallback(async (email: string, password: string) => {
        if (password === 'wrong') return { error: { message: 'Invalid credentials' } };
        setUser({ email });
        return { error: null };
      }, []);

      const signUp = useCallback(async (email: string, _password: string) => {
        setUser({ email });
        return { error: null };
      }, []);

      const signOut = useCallback(async () => {
        setUser(null);
      }, []);

      return {
        user,
        session: user ? { user } : null,
        loading: false,
        signIn,
        signUp,
        signOut,
        isConfigured: true,
      };
    },
  };
});

function createWrapper() {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <AppProvider>{children}</AppProvider>;
  };
}

describe('AppContext', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockBooks = [...initialBooks];
    mockRecords = [...initialIssuedRecords];
    mockActivity = [...initialActivityLog];
  });

  describe('Authentication', () => {
    it('starts unauthenticated', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('logs in with valid credentials', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      let loginResult: { success: boolean; message: string };
      await act(async () => {
        loginResult = await result.current.login('test@example.com', 'password123');
      });

      expect(loginResult!).toEqual({ success: true, message: 'Login successful' });
      await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    });

    it('rejects wrong password', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      let loginResult: { success: boolean; message: string };
      await act(async () => {
        loginResult = await result.current.login('test@example.com', 'wrong');
      });

      expect(loginResult!.success).toBe(false);
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('locks out after 5 failed attempts', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      for (let i = 0; i < 5; i++) {
        await act(async () => {
          await result.current.login('test@example.com', 'wrong');
        });
      }

      expect(result.current.isLocked).toBe(true);
      expect(result.current.loginAttemptsRemaining).toBe(0);
    });

    it('logs out successfully', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.isAuthenticated).toBe(true));

      await act(async () => { await result.current.logout(); });
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('Book Issue Limit', () => {
    it('allows issuing up to 2 books per student', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.books.length).toBeGreaterThan(0));

      const book = result.current.books[0];
      await act(async () => {
        await result.current.issueBook({
          studentName: 'Test Student',
          admissionNo: 'ADM-TEST',
          classForm: 'Form 1A',
          bookId: book.id,
          bookTitle: book.title,
          issueDate: '2026-05-01',
          dueDate: '2026-06-01',
        });
      });

      const secondBook = result.current.books[1];
      await act(async () => {
        await result.current.issueBook({
          studentName: 'Test Student',
          admissionNo: 'ADM-TEST',
          classForm: 'Form 1A',
          bookId: secondBook.id,
          bookTitle: secondBook.title,
          issueDate: '2026-05-01',
          dueDate: '2026-06-01',
        });
      });

      const thirdBook = result.current.books[2];
      let thirdResult: { success: boolean; message: string };
      await act(async () => {
        thirdResult = await result.current.issueBook({
          studentName: 'Test Student',
          admissionNo: 'ADM-TEST',
          classForm: 'Form 1A',
          bookId: thirdBook.id,
          bookTitle: thirdBook.title,
          issueDate: '2026-05-01',
          dueDate: '2026-06-01',
        });
      });

      expect(thirdResult!).toBeDefined();
      expect(thirdResult!.success).toBe(false);
      expect(thirdResult!.message).toContain('maximum borrow limit');
    });
  });

  describe('Overdue Auto-Detection', () => {
    it('marks active records with past due date as overdue', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.issuedRecords.length).toBeGreaterThan(0));

      const overdueRecords = result.current.issuedRecords.filter(r => r.status === 'overdue');
      expect(overdueRecords.length).toBeGreaterThan(0);
    });
  });

  describe('Return with Fine', () => {
    it('calculates fine on return of overdue book', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.issuedRecords.length).toBeGreaterThan(0));

      const overdueRecord = result.current.issuedRecords.find(r => r.status === 'overdue');
      expect(overdueRecord).toBeDefined();

      await act(async () => {
        await result.current.returnBook(overdueRecord!.id);
      });

      const returned = result.current.issuedRecords.find(r => r.id === overdueRecord!.id);
      expect(returned?.status).toBe('returned');
      expect(returned?.fine).toBeGreaterThan(0);
      expect(returned?.returnDate).toBeDefined();
    });
  });

  describe('Theme', () => {
    it('toggles between light and dark', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });

      expect(result.current.theme).toBe('light');
      act(() => { result.current.toggleTheme(); });
      expect(result.current.theme).toBe('dark');
      act(() => { result.current.toggleTheme(); });
      expect(result.current.theme).toBe('light');
    });
  });

  describe('localStorage Persistence', () => {
    it('persists theme to localStorage', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });

      act(() => { result.current.toggleTheme(); });
      expect(window.localStorage.getItem('bims_theme')).toBe('"dark"');
    });
  });

  describe('Book CRUD', () => {
    it('adds a new book', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.books.length).toBeGreaterThan(0));

      const initialCount = result.current.books.length;

      await act(async () => {
        await result.current.addBook({
          title: 'Test Book',
          author: 'Test Author',
          isbn: '123-4-56-789012-3',
          quantity: 5,
          available: 5,
          category: 'Literature',
          year: 2024,
        });
      });

      expect(result.current.books.length).toBe(initialCount + 1);
      expect(result.current.books.some(b => b.title === 'Test Book')).toBe(true);
    });

    it('deletes a book', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.books.length).toBeGreaterThan(0));

      const bookToDelete = result.current.books[0];
      const initialCount = result.current.books.length;

      await act(async () => {
        await result.current.deleteBook(bookToDelete.id);
      });

      expect(result.current.books.length).toBe(initialCount - 1);
      expect(result.current.books.some(b => b.id === bookToDelete.id)).toBe(false);
    });

    it('updates a book', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.books.length).toBeGreaterThan(0));

      const bookToUpdate = result.current.books[0];

      await act(async () => {
        await result.current.updateBook({ ...bookToUpdate, title: 'Updated Title' });
      });

      const updated = result.current.books.find(b => b.id === bookToUpdate.id);
      expect(updated?.title).toBe('Updated Title');
    });
  });

  describe('Stats', () => {
    it('computes totalBooks correctly', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.books.length).toBeGreaterThan(0));

      const expected = result.current.books.reduce((sum, b) => sum + b.quantity, 0);
      expect(result.current.totalBooks).toBe(expected);
    });

    it('computes availableBooks correctly', async () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useApp(), { wrapper });
      await waitFor(() => expect(result.current.dataLoading).toBe(false));

      await act(async () => { await result.current.login('test@example.com', 'password123'); });
      await waitFor(() => expect(result.current.books.length).toBeGreaterThan(0));

      const expected = result.current.books.reduce((sum, b) => sum + b.available, 0);
      expect(result.current.availableBooks).toBe(expected);
    });
  });
});
