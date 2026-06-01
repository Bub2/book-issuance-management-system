import { Book, IssuedRecord, ActivityLog } from '../data/store';

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvField(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

export function exportBooksToCsv(books: Book[]): void {
  const headers = ['ID', 'Title', 'Author', 'ISBN', 'Category', 'Year', 'Quantity', 'Available', 'Status'];
  const rows = books.map(book => [
    book.id,
    escapeCsvField(book.title),
    escapeCsvField(book.author),
    book.isbn,
    book.category,
    book.year.toString(),
    book.quantity.toString(),
    book.available.toString(),
    book.available === 0 ? 'Out of Stock' : 'Available',
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const timestamp = new Date().toISOString().split('T')[0];
  downloadFile(csv, `book-inventory-${timestamp}.csv`, 'text/csv;charset=utf-8;');
}

export function exportIssuedBooksToCsv(records: IssuedRecord[]): void {
  const headers = [
    'ID', 'Student Name', 'Admission No', 'Class/Form', 'Book Title',
    'Issue Date', 'Due Date', 'Return Date', 'Status', 'Fine (KES)',
  ];
  const rows = records.map(record => [
    record.id,
    escapeCsvField(record.studentName),
    record.admissionNo,
    record.classForm,
    escapeCsvField(record.bookTitle),
    record.issueDate,
    record.dueDate,
    record.returnDate || '',
    record.status,
    record.fine?.toString() || '0',
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const timestamp = new Date().toISOString().split('T')[0];
  downloadFile(csv, `issued-books-${timestamp}.csv`, 'text/csv;charset=utf-8;');
}

export interface BackupData {
  version: string;
  exportedAt: string;
  books: Book[];
  issuedRecords: IssuedRecord[];
  activityLog: ActivityLog[];
}

export function createBackup(
  books: Book[],
  issuedRecords: IssuedRecord[],
  activityLog: ActivityLog[]
): void {
  const backup: BackupData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    books,
    issuedRecords,
    activityLog,
  };

  const json = JSON.stringify(backup, null, 2);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadFile(json, `bims-backup-${timestamp}.json`, 'application/json');
}

export function parseBackupFile(file: File): Promise<BackupData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (!data.version || !data.books || !data.issuedRecords) {
          reject(new Error('Invalid backup file format'));
          return;
        }

        if (!Array.isArray(data.books) || !Array.isArray(data.issuedRecords)) {
          reject(new Error('Backup data is corrupted'));
          return;
        }

        resolve(data as BackupData);
      } catch {
        reject(new Error('Failed to parse backup file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
