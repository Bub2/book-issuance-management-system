-- ============================================================
-- BIMS - Supabase Schema (Production Hardened)
-- Run this in your Supabase SQL Editor to set up all tables.
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: books
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0 AND char_length(title) <= 200),
  author TEXT NOT NULL CHECK (char_length(trim(author)) > 0 AND char_length(author) <= 100),
  isbn TEXT NOT NULL DEFAULT '' CHECK (char_length(isbn) <= 20),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  available INTEGER NOT NULL DEFAULT 0 CHECK (available >= 0),
  category TEXT NOT NULL DEFAULT '' CHECK (char_length(category) <= 50),
  year INTEGER NOT NULL DEFAULT 2024 CHECK (year >= 1000 AND year <= 2200),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TABLE: issued_records
-- ============================================================
CREATE TABLE IF NOT EXISTS issued_records (
  id TEXT PRIMARY KEY,
  student_name TEXT NOT NULL CHECK (char_length(trim(student_name)) > 0 AND char_length(student_name) <= 100),
  admission_no TEXT NOT NULL CHECK (char_length(trim(admission_no)) > 0 AND char_length(admission_no) <= 20),
  class_form TEXT NOT NULL CHECK (char_length(class_form) <= 20),
  book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  book_title TEXT NOT NULL CHECK (char_length(book_title) <= 200),
  issue_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  return_date TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned', 'overdue')),
  fine INTEGER DEFAULT 0 CHECK (fine >= 0),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- TABLE: activity_log
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_log (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('issue', 'return', 'add_book')),
  description TEXT NOT NULL CHECK (char_length(description) > 0),
  timestamp TEXT NOT NULL,
  student_name TEXT,
  book_title TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_issued_records_status ON issued_records(status);
CREATE INDEX IF NOT EXISTS idx_issued_records_admission ON issued_records(admission_no);
CREATE INDEX IF NOT EXISTS idx_issued_records_book_id ON issued_records(book_id);
CREATE INDEX IF NOT EXISTS idx_issued_records_issue_date ON issued_records(issue_date DESC);
CREATE INDEX IF NOT EXISTS idx_issued_records_status_due ON issued_records(status, due_date) WHERE status IN ('active', 'overdue');
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
CREATE INDEX IF NOT EXISTS idx_books_isbn ON books(isbn) WHERE isbn != '';
CREATE INDEX IF NOT EXISTS idx_activity_log_timestamp ON activity_log(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_activity_log_type ON activity_log(type);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE issued_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users full access to all tables
CREATE POLICY "Authenticated users can manage books"
  ON books FOR ALL
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can manage issued_records"
  ON issued_records FOR ALL
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can manage activity_log"
  ON activity_log FOR ALL
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================
-- AUTO-UPDATE updated_at TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER books_updated_at
  BEFORE UPDATE ON books
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- SEED DATA (books) - Only inserts if table is empty
-- ============================================================
INSERT INTO books (id, title, author, isbn, quantity, available, category, year)
SELECT * FROM (VALUES
  ('b001', 'To Kill a Mockingbird', 'Harper Lee', '978-0-06-112008-4', 12, 9, 'Literature', 1960),
  ('b002', 'Things Fall Apart', 'Chinua Achebe', '978-0-385-47454-2', 8, 5, 'Literature', 1958),
  ('b003', 'The Great Gatsby', 'F. Scott Fitzgerald', '978-0-7432-7356-5', 15, 13, 'Literature', 1925),
  ('b004', 'Mathematics for Secondary Schools', 'Kenya Institute of Education', '978-9966-25-018-4', 45, 38, 'Mathematics', 2019),
  ('b005', 'Biology: A Global Approach', 'Campbell & Reece', '978-0-321-77565-8', 22, 17, 'Sciences', 2020),
  ('b006', 'Kenya Certificate of Secondary Education Chemistry', 'KIE Editorial Team', '978-9966-25-042-9', 30, 25, 'Sciences', 2018),
  ('b007', 'History & Government Form 3', 'KIE Editorial Team', '978-9966-25-031-3', 28, 24, 'Humanities', 2017),
  ('b008', 'Blossoms of the Savannah', 'Henry Ole Kulet', '978-9966-25-005-4', 20, 16, 'Literature', 2008),
  ('b009', 'Physics for Secondary Schools', 'Charles Chepkwony', '978-9966-25-019-1', 35, 32, 'Sciences', 2020),
  ('b010', 'Geography Form 4', 'KIE Editorial Team', '978-9966-25-047-4', 18, 14, 'Humanities', 2019),
  ('b011', 'English Grammar in Use', 'Raymond Murphy', '978-0-521-18906-4', 25, 22, 'Languages', 2012),
  ('b012', 'Kiswahili Fasaha Form 1-4', 'Wanjiku Mukabi Kabira', '978-9966-25-061-0', 27, 23, 'Languages', 2016)
) AS v(id, title, author, isbn, quantity, available, category, year)
WHERE NOT EXISTS (SELECT 1 FROM books LIMIT 1);

-- ============================================================
-- SEED DATA (issued_records)
-- ============================================================
INSERT INTO issued_records (id, student_name, admission_no, class_form, book_id, book_title, issue_date, due_date, status, fine)
SELECT * FROM (VALUES
  ('r001', 'John Mwangi', 'ADM-001', 'Form 3A', 'b001', 'To Kill a Mockingbird', '2026-03-15', '2026-04-15', 'active', 0),
  ('r002', 'Aisha Kamau', 'ADM-002', 'Form 2B', 'b002', 'Things Fall Apart', '2026-04-01', '2026-04-30', 'active', 0),
  ('r003', 'Brian Otieno', 'ADM-003', 'Form 4A', 'b004', 'Mathematics for Secondary Schools', '2026-02-20', '2026-03-20', 'overdue', 0),
  ('r004', 'Grace Wanjiru', 'ADM-004', 'Form 1C', 'b008', 'Blossoms of the Savannah', '2026-04-05', '2026-05-05', 'active', 0),
  ('r005', 'Kevin Kipchoge', 'ADM-005', 'Form 3B', 'b005', 'Biology: A Global Approach', '2026-03-10', '2026-04-10', 'overdue', 0),
  ('r006', 'Fatuma Hassan', 'ADM-006', 'Form 2A', 'b007', 'History & Government Form 3', '2026-04-08', '2026-05-08', 'active', 0),
  ('r007', 'Peter Njoroge', 'ADM-007', 'Form 4B', 'b006', 'Kenya Certificate of Secondary Education Chemistry', '2026-04-10', '2026-05-10', 'active', 0),
  ('r008', 'Mercy Achieng', 'ADM-008', 'Form 1A', 'b012', 'Kiswahili Fasaha Form 1-4', '2026-04-12', '2026-05-12', 'active', 0),
  ('r009', 'Samuel Mutua', 'ADM-009', 'Form 3C', 'b009', 'Physics for Secondary Schools', '2026-03-01', '2026-03-31', 'returned', 0),
  ('r010', 'Diana Chebet', 'ADM-010', 'Form 2C', 'b011', 'English Grammar in Use', '2026-04-02', '2026-05-02', 'active', 0),
  ('r011', 'Emmanuel Odhiambo', 'ADM-011', 'Form 4C', 'b003', 'The Great Gatsby', '2026-03-25', '2026-04-25', 'active', 0),
  ('r012', 'Lydia Wambui', 'ADM-012', 'Form 1B', 'b010', 'Geography Form 4', '2026-04-14', '2026-05-14', 'active', 0)
) AS v(id, student_name, admission_no, class_form, book_id, book_title, issue_date, due_date, status, fine)
WHERE NOT EXISTS (SELECT 1 FROM issued_records LIMIT 1);

-- ============================================================
-- SEED DATA (activity_log)
-- ============================================================
INSERT INTO activity_log (id, type, description, timestamp, student_name, book_title)
SELECT * FROM (VALUES
  ('a001', 'issue', 'Book issued to Lydia Wambui (Form 1B)', '2026-04-14T09:30:00', 'Lydia Wambui', 'Geography Form 4'),
  ('a002', 'issue', 'Book issued to Mercy Achieng (Form 1A)', '2026-04-12T10:15:00', 'Mercy Achieng', 'Kiswahili Fasaha Form 1-4'),
  ('a003', 'issue', 'Book issued to Peter Njoroge (Form 4B)', '2026-04-10T08:45:00', 'Peter Njoroge', 'KCSE Chemistry'),
  ('a004', 'issue', 'Book issued to Fatuma Hassan (Form 2A)', '2026-04-08T11:00:00', 'Fatuma Hassan', 'History & Government Form 3'),
  ('a005', 'return', 'Book returned by Samuel Mutua (Form 3C)', '2026-03-28T14:20:00', 'Samuel Mutua', 'Physics for Secondary Schools')
) AS v(id, type, description, timestamp, student_name, book_title)
WHERE NOT EXISTS (SELECT 1 FROM activity_log LIMIT 1);
