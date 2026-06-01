export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export function validateIsbn(isbn: string): ValidationResult {
  const errors: string[] = [];
  const cleaned = isbn.replace(/[-\s]/g, '');

  if (!cleaned) {
    return { isValid: true, errors: [] };
  }

  if (!/^(\d{9}[\dX])(\d{3})?$/.test(cleaned)) {
    errors.push('ISBN must be 10 or 13 digits (ISBN-10 may end with X)');
    return { isValid: false, errors };
  }

  if (cleaned.length === 10) {
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleaned[i]) * (10 - i);
    }
    const lastChar = cleaned[9].toUpperCase();
    const checkDigit = lastChar === 'X' ? 10 : parseInt(lastChar);
    sum += checkDigit;

    if (sum % 11 !== 0) {
      errors.push('Invalid ISBN-10 check digit');
    }
  }

  if (cleaned.length === 13) {
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(cleaned[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    if (parseInt(cleaned[12]) !== checkDigit) {
      errors.push('Invalid ISBN-13 check digit');
    }
  }

  return { isValid: errors.length === 0, errors };
}

export function validateBook(book: {
  title: string;
  author: string;
  isbn: string;
  quantity: number;
  available: number;
  category: string;
  year: number;
}): ValidationResult {
  const errors: string[] = [];

  if (!book.title.trim()) {
    errors.push('Title is required');
  } else if (book.title.length > 200) {
    errors.push('Title must be under 200 characters');
  }

  if (!book.author.trim()) {
    errors.push('Author is required');
  } else if (book.author.length > 100) {
    errors.push('Author name must be under 100 characters');
  }

  if (book.quantity < 0) {
    errors.push('Quantity cannot be negative');
  }

  if (book.available < 0) {
    errors.push('Available count cannot be negative');
  }

  if (book.available > book.quantity) {
    errors.push('Available cannot exceed total quantity');
  }

  if (book.year < 1000 || book.year > new Date().getFullYear() + 1) {
    errors.push('Invalid publication year');
  }

  if (book.isbn) {
    const isbnResult = validateIsbn(book.isbn);
    errors.push(...isbnResult.errors);
  }

  return { isValid: errors.length === 0, errors };
}

export function validateIssueRecord(record: {
  studentName: string;
  admissionNo: string;
  bookId: string;
  issueDate: string;
  dueDate: string;
}): ValidationResult {
  const errors: string[] = [];

  if (!record.studentName.trim()) {
    errors.push('Student name is required');
  } else if (record.studentName.length > 100) {
    errors.push('Student name must be under 100 characters');
  }

  if (!record.admissionNo.trim()) {
    errors.push('Admission number is required');
  } else if (record.admissionNo.length > 20) {
    errors.push('Admission number must be under 20 characters');
  }

  if (!record.bookId) {
    errors.push('Please select a book');
  }

  if (!record.issueDate) {
    errors.push('Issue date is required');
  }

  if (!record.dueDate) {
    errors.push('Due date is required');
  }

  if (record.issueDate && record.dueDate) {
    const issue = new Date(record.issueDate);
    const due = new Date(record.dueDate);
    if (due < issue) {
      errors.push('Due date cannot be before issue date');
    }

    const maxDays = 90;
    const diffDays = Math.ceil((due.getTime() - issue.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > maxDays) {
      errors.push(`Loan period cannot exceed ${maxDays} days`);
    }
  }

  return { isValid: errors.length === 0, errors };
}
