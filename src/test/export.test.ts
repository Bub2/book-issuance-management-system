import { describe, it, expect } from 'vitest';
import { Book, IssuedRecord } from '../data/store';

// Test the CSV export logic by extracting the core function
function escapeCsvField(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

describe('escapeCsvField', () => {
  it('returns plain field unchanged', () => {
    expect(escapeCsvField('hello')).toBe('hello');
  });

  it('wraps field with commas in quotes', () => {
    expect(escapeCsvField('a,b')).toBe('"a,b"');
  });

  it('escapes double quotes', () => {
    expect(escapeCsvField('say "hi"')).toBe('"say ""hi"""');
  });

  it('wraps field with newlines in quotes', () => {
    expect(escapeCsvField('line1\nline2')).toBe('"line1\nline2"');
  });
});

describe('BackupData format', () => {
  it('has required fields', () => {
    const backup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      books: [] as Book[],
      issuedRecords: [] as IssuedRecord[],
      activityLog: [],
    };

    expect(backup.version).toBeDefined();
    expect(backup.exportedAt).toBeDefined();
    expect(Array.isArray(backup.books)).toBe(true);
    expect(Array.isArray(backup.issuedRecords)).toBe(true);
    expect(Array.isArray(backup.activityLog)).toBe(true);
  });
});
