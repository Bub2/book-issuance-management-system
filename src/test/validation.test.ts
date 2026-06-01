import { describe, it, expect } from 'vitest';
import { validateIsbn, validateBook, validateIssueRecord } from '../utils/validation';

describe('validateIsbn', () => {
  it('accepts valid ISBN-10', () => {
    const result = validateIsbn('0-306-40615-2');
    expect(result.isValid).toBe(true);
  });

  it('accepts valid ISBN-13', () => {
    const result = validateIsbn('978-0-306-40615-7');
    expect(result.isValid).toBe(true);
  });

  it('accepts empty ISBN', () => {
    expect(validateIsbn('').isValid).toBe(true);
  });

  it('rejects ISBN with wrong length', () => {
    const result = validateIsbn('12345');
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('10 or 13 digits');
  });

  it('rejects ISBN-13 with wrong check digit', () => {
    const result = validateIsbn('978-0-306-40615-0');
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('check digit');
  });

  it('accepts ISBN-10 with X check digit', () => {
    // 0-672-30712-X is a valid ISBN-10 (check digit X = 10)
    const result = validateIsbn('067230712X');
    expect(result.isValid).toBe(true);
  });
});

describe('validateBook', () => {
  const validBook = {
    title: 'Test Book',
    author: 'Test Author',
    isbn: '',
    quantity: 10,
    available: 10,
    category: 'Literature',
    year: 2024,
  };

  it('accepts valid book', () => {
    expect(validateBook(validBook).isValid).toBe(true);
  });

  it('rejects empty title', () => {
    expect(validateBook({ ...validBook, title: '' }).isValid).toBe(false);
  });

  it('rejects empty author', () => {
    expect(validateBook({ ...validBook, author: '' }).isValid).toBe(false);
  });

  it('rejects negative quantity', () => {
    expect(validateBook({ ...validBook, quantity: -1 }).isValid).toBe(false);
  });

  it('rejects available > quantity', () => {
    expect(validateBook({ ...validBook, quantity: 5, available: 10 }).isValid).toBe(false);
  });

  it('rejects invalid year', () => {
    expect(validateBook({ ...validBook, year: 500 }).isValid).toBe(false);
  });

  it('rejects title > 200 chars', () => {
    expect(validateBook({ ...validBook, title: 'A'.repeat(201) }).isValid).toBe(false);
  });
});

describe('validateIssueRecord', () => {
  const validRecord = {
    studentName: 'John Doe',
    admissionNo: 'ADM-001',
    bookId: 'b001',
    issueDate: '2026-05-01',
    dueDate: '2026-06-01',
  };

  it('accepts valid record', () => {
    expect(validateIssueRecord(validRecord).isValid).toBe(true);
  });

  it('rejects empty student name', () => {
    expect(validateIssueRecord({ ...validRecord, studentName: '' }).isValid).toBe(false);
  });

  it('rejects empty admission number', () => {
    expect(validateIssueRecord({ ...validRecord, admissionNo: '' }).isValid).toBe(false);
  });

  it('rejects missing book', () => {
    expect(validateIssueRecord({ ...validRecord, bookId: '' }).isValid).toBe(false);
  });

  it('rejects due date before issue date', () => {
    expect(validateIssueRecord({ ...validRecord, issueDate: '2026-06-01', dueDate: '2026-05-01' }).isValid).toBe(false);
  });

  it('rejects loan period > 90 days', () => {
    expect(validateIssueRecord({ ...validRecord, issueDate: '2026-01-01', dueDate: '2026-06-01' }).isValid).toBe(false);
  });
});
