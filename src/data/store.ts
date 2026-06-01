// ============================================================
// DEPARTMENTAL BOOK STORE - DATA STORE
// ============================================================
// Edit sample data below to customize books, students, and records
// All data is stored in-memory (resets on page refresh)
// ============================================================

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  quantity: number;
  available: number;
  category: string;
  year: number;
}

export interface IssuedRecord {
  id: string;
  studentName: string;
  admissionNo: string;
  classForm: string;
  bookId: string;
  bookTitle: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
  fine?: number;
}

export interface ActivityLog {
  id: string;
  type: 'issue' | 'return' | 'add_book';
  description: string;
  timestamp: string;
  studentName?: string;
  bookTitle?: string;
}

// ============================================================
// SAMPLE BOOKS DATA - Edit titles, authors, ISBNs, quantities
// ============================================================
export const initialBooks: Book[] = [
  {
    id: 'b001',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0-06-112008-4',
    quantity: 12,
    available: 9,
    category: 'Literature',
    year: 1960,
  },
  {
    id: 'b002',
    title: 'Things Fall Apart',
    author: 'Chinua Achebe',
    isbn: '978-0-385-47454-2',
    quantity: 8,
    available: 5,
    category: 'Literature',
    year: 1958,
  },
  {
    id: 'b003',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0-7432-7356-5',
    quantity: 15,
    available: 13,
    category: 'Literature',
    year: 1925,
  },
  {
    id: 'b004',
    title: 'Mathematics for Secondary Schools',
    author: 'Kenya Institute of Education',
    isbn: '978-9966-25-018-4',
    quantity: 45,
    available: 38,
    category: 'Mathematics',
    year: 2019,
  },
  {
    id: 'b005',
    title: 'Biology: A Global Approach',
    author: 'Campbell & Reece',
    isbn: '978-0-321-77565-8',
    quantity: 22,
    available: 17,
    category: 'Sciences',
    year: 2020,
  },
  {
    id: 'b006',
    title: 'Kenya Certificate of Secondary Education Chemistry',
    author: 'KIE Editorial Team',
    isbn: '978-9966-25-042-9',
    quantity: 30,
    available: 25,
    category: 'Sciences',
    year: 2018,
  },
  {
    id: 'b007',
    title: 'History & Government Form 3',
    author: 'KIE Editorial Team',
    isbn: '978-9966-25-031-3',
    quantity: 28,
    available: 24,
    category: 'Humanities',
    year: 2017,
  },
  {
    id: 'b008',
    title: 'Blossoms of the Savannah',
    author: 'Henry Ole Kulet',
    isbn: '978-9966-25-005-4',
    quantity: 20,
    available: 16,
    category: 'Literature',
    year: 2008,
  },
  {
    id: 'b009',
    title: 'Physics for Secondary Schools',
    author: 'Charles Chepkwony',
    isbn: '978-9966-25-019-1',
    quantity: 35,
    available: 32,
    category: 'Sciences',
    year: 2020,
  },
  {
    id: 'b010',
    title: 'Geography Form 4',
    author: 'KIE Editorial Team',
    isbn: '978-9966-25-047-4',
    quantity: 18,
    available: 14,
    category: 'Humanities',
    year: 2019,
  },
  {
    id: 'b011',
    title: 'English Grammar in Use',
    author: 'Raymond Murphy',
    isbn: '978-0-521-18906-4',
    quantity: 25,
    available: 22,
    category: 'Languages',
    year: 2012,
  },
  {
    id: 'b012',
    title: 'Kiswahili Fasaha Form 1-4',
    author: 'Wanjiku Mukabi Kabira',
    isbn: '978-9966-25-061-0',
    quantity: 27,
    available: 23,
    category: 'Languages',
    year: 2016,
  },
];

// ============================================================
// SAMPLE ISSUED RECORDS - Edit student names, classes, dates
// ============================================================
export const initialIssuedRecords: IssuedRecord[] = [
  {
    id: 'r001',
    studentName: 'John Mwangi',
    admissionNo: 'ADM-001',
    classForm: 'Form 3A',
    bookId: 'b001',
    bookTitle: 'To Kill a Mockingbird',
    issueDate: '2026-03-15',
    dueDate: '2026-04-15',
    status: 'active',
  },
  {
    id: 'r002',
    studentName: 'Aisha Kamau',
    admissionNo: 'ADM-002',
    classForm: 'Form 2B',
    bookId: 'b002',
    bookTitle: 'Things Fall Apart',
    issueDate: '2026-04-01',
    dueDate: '2026-04-30',
    status: 'active',
  },
  {
    id: 'r003',
    studentName: 'Brian Otieno',
    admissionNo: 'ADM-003',
    classForm: 'Form 4A',
    bookId: 'b004',
    bookTitle: 'Mathematics for Secondary Schools',
    issueDate: '2026-02-20',
    dueDate: '2026-03-20',
    status: 'overdue',
  },
  {
    id: 'r004',
    studentName: 'Grace Wanjiru',
    admissionNo: 'ADM-004',
    classForm: 'Form 1C',
    bookId: 'b008',
    bookTitle: 'Blossoms of the Savannah',
    issueDate: '2026-04-05',
    dueDate: '2026-05-05',
    status: 'active',
  },
  {
    id: 'r005',
    studentName: 'Kevin Kipchoge',
    admissionNo: 'ADM-005',
    classForm: 'Form 3B',
    bookId: 'b005',
    bookTitle: 'Biology: A Global Approach',
    issueDate: '2026-03-10',
    dueDate: '2026-04-10',
    status: 'overdue',
  },
  {
    id: 'r006',
    studentName: 'Fatuma Hassan',
    admissionNo: 'ADM-006',
    classForm: 'Form 2A',
    bookId: 'b007',
    bookTitle: 'History & Government Form 3',
    issueDate: '2026-04-08',
    dueDate: '2026-05-08',
    status: 'active',
  },
  {
    id: 'r007',
    studentName: 'Peter Njoroge',
    admissionNo: 'ADM-007',
    classForm: 'Form 4B',
    bookId: 'b006',
    bookTitle: 'Kenya Certificate of Secondary Education Chemistry',
    issueDate: '2026-04-10',
    dueDate: '2026-05-10',
    status: 'active',
  },
  {
    id: 'r008',
    studentName: 'Mercy Achieng',
    admissionNo: 'ADM-008',
    classForm: 'Form 1A',
    bookId: 'b012',
    bookTitle: 'Kiswahili Fasaha Form 1-4',
    issueDate: '2026-04-12',
    dueDate: '2026-05-12',
    status: 'active',
  },
  {
    id: 'r009',
    studentName: 'Samuel Mutua',
    admissionNo: 'ADM-009',
    classForm: 'Form 3C',
    bookId: 'b009',
    bookTitle: 'Physics for Secondary Schools',
    issueDate: '2026-03-01',
    dueDate: '2026-03-31',
    status: 'returned',
    returnDate: '2026-03-28',
  },
  {
    id: 'r010',
    studentName: 'Diana Chebet',
    admissionNo: 'ADM-010',
    classForm: 'Form 2C',
    bookId: 'b011',
    bookTitle: 'English Grammar in Use',
    issueDate: '2026-04-02',
    dueDate: '2026-05-02',
    status: 'active',
  },
  {
    id: 'r011',
    studentName: 'Emmanuel Odhiambo',
    admissionNo: 'ADM-011',
    classForm: 'Form 4C',
    bookId: 'b003',
    bookTitle: 'The Great Gatsby',
    issueDate: '2026-03-25',
    dueDate: '2026-04-25',
    status: 'active',
  },
  {
    id: 'r012',
    studentName: 'Lydia Wambui',
    admissionNo: 'ADM-012',
    classForm: 'Form 1B',
    bookId: 'b010',
    bookTitle: 'Geography Form 4',
    issueDate: '2026-04-14',
    dueDate: '2026-05-14',
    status: 'active',
  },
];

// ============================================================
// INITIAL ACTIVITY LOG
// ============================================================
export const initialActivityLog: ActivityLog[] = [
  {
    id: 'a001',
    type: 'issue',
    description: 'Book issued to Lydia Wambui (Form 1B)',
    timestamp: '2026-04-14T09:30:00',
    studentName: 'Lydia Wambui',
    bookTitle: 'Geography Form 4',
  },
  {
    id: 'a002',
    type: 'issue',
    description: 'Book issued to Mercy Achieng (Form 1A)',
    timestamp: '2026-04-12T10:15:00',
    studentName: 'Mercy Achieng',
    bookTitle: 'Kiswahili Fasaha Form 1-4',
  },
  {
    id: 'a003',
    type: 'issue',
    description: 'Book issued to Peter Njoroge (Form 4B)',
    timestamp: '2026-04-10T08:45:00',
    studentName: 'Peter Njoroge',
    bookTitle: 'KCSE Chemistry',
  },
  {
    id: 'a004',
    type: 'issue',
    description: 'Book issued to Fatuma Hassan (Form 2A)',
    timestamp: '2026-04-08T11:00:00',
    studentName: 'Fatuma Hassan',
    bookTitle: 'History & Government Form 3',
  },
  {
    id: 'a005',
    type: 'return',
    description: 'Book returned by Samuel Mutua (Form 3C)',
    timestamp: '2026-03-28T14:20:00',
    studentName: 'Samuel Mutua',
    bookTitle: 'Physics for Secondary Schools',
  },
];
