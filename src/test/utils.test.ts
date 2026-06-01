import { describe, it, expect } from 'vitest';
import { sanitizeInput, calculateFine } from '../utils/storage';

describe('sanitizeInput', () => {
  it('removes HTML tags', () => {
    expect(sanitizeInput('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
  });

  it('escapes ampersands', () => {
    expect(sanitizeInput('A & B')).toBe('A &amp; B');
  });

  it('escapes single quotes', () => {
    expect(sanitizeInput("it's a test")).toBe('it&#x27;s a test');
  });

  it('trims whitespace', () => {
    expect(sanitizeInput('  hello  ')).toBe('hello');
  });

  it('handles normal text unchanged', () => {
    expect(sanitizeInput('Normal Book Title')).toBe('Normal Book Title');
  });

  it('handles empty string', () => {
    expect(sanitizeInput('')).toBe('');
  });

  it('truncates input exceeding max length', () => {
    const longInput = 'A'.repeat(600);
    const result = sanitizeInput(longInput);
    expect(result.length).toBeLessThanOrEqual(500);
  });
});

describe('calculateFine', () => {
  it('returns 0 when returned on due date', () => {
    expect(calculateFine('2026-05-01', '2026-05-01')).toBe(0);
  });

  it('returns 0 when returned before due date', () => {
    expect(calculateFine('2026-05-10', '2026-05-01')).toBe(0);
  });

  it('calculates fine for 1 day overdue', () => {
    expect(calculateFine('2026-05-01', '2026-05-02')).toBe(50);
  });

  it('calculates fine for 5 days overdue', () => {
    expect(calculateFine('2026-05-01', '2026-05-06')).toBe(250);
  });

  it('calculates fine for 30 days overdue', () => {
    expect(calculateFine('2026-04-01', '2026-05-01')).toBe(1500);
  });
});
