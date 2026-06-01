const MAX_INPUT_LENGTH = 500;

export function sanitizeInput(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim()
    .slice(0, MAX_INPUT_LENGTH);
}

const FINE_PER_DAY = 50;

export function calculateFine(dueDate: string, returnDate: string): number {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);
  const diffMs = returned.getTime() - due.getTime();
  if (diffMs <= 0) return 0;
  const daysOverdue = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return daysOverdue * FINE_PER_DAY;
}

export function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

export function generateId(prefix: string): string {
  return `${prefix}${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
