import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { validateIssueRecord } from '../utils/validation';
import { useToast } from '../components/Toast';

const CLASSES = [
  'Form 1A', 'Form 1B', 'Form 1C', 'Form 1D',
  'Form 2A', 'Form 2B', 'Form 2C', 'Form 2D',
  'Form 3A', 'Form 3B', 'Form 3C', 'Form 3D',
  'Form 4A', 'Form 4B', 'Form 4C', 'Form 4D',
];

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}
function getDefaultDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split('T')[0];
}

export default function IssueBook() {
  const navigate = useNavigate();
  const { books, issueBook, theme, isAuthenticated } = useApp();
  const { showToast } = useToast();
  const isDark = theme === 'dark';

  const [form, setForm] = useState({
    studentName: '',
    admissionNo: '',
    classForm: 'Form 1A',
    bookId: '',
    issueDate: getTodayStr(),
    dueDate: getDefaultDueDate(),
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const availableBooks = books.filter(b => b.available > 0);
  const selectedBook = books.find(b => b.id === form.bookId);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateIssueRecord({
      studentName: form.studentName,
      admissionNo: form.admissionNo,
      bookId: form.bookId,
      issueDate: form.issueDate,
      dueDate: form.dueDate,
    });

    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    if (!isAuthenticated) {
      setError('You must be logged in as Admin to issue books.');
      return;
    }

    setLoading(true);
    try {
      const result = await issueBook({
        studentName: form.studentName.trim(),
        admissionNo: form.admissionNo.trim() || `ADM-${Date.now()}`,
        classForm: form.classForm,
        bookId: form.bookId,
        bookTitle: selectedBook?.title || '',
        issueDate: form.issueDate,
        dueDate: form.dueDate,
      });

      if (result.success) {
        showToast(`Book issued to ${form.studentName}`, 'success');
        setSuccess(true);
        setForm({
          studentName: '',
          admissionNo: '',
          classForm: 'Form 1A',
          bookId: '',
          issueDate: getTodayStr(),
          dueDate: getDefaultDueDate(),
        });
      } else {
        setError(result.message);
        showToast(result.message, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4">
        <div className="text-7xl" aria-hidden="true">🔒</div>
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Admin Access Required
        </h2>
        <p className={`text-sm max-w-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          You need to be logged in as an administrator to issue or return books.
          Please log in using the Admin button in the top navigation.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          📤 Issue New Book
        </h2>
        <p className={`text-sm mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Fill in the student and book details to issue a book
        </p>
      </div>

      {/* Success banner */}
      {success && (
        <div
          className="rounded-2xl p-5 bg-green-50 border border-green-200 flex items-start gap-4"
          style={{ animation: 'slideUp 0.3s ease-out' }}
        >
          <div className="text-3xl">✅</div>
          <div>
            <h4 className="font-bold text-green-800 text-base">Book Issued Successfully!</h4>
            <p className="text-green-700 text-sm mt-0.5">
              The book has been issued and the inventory has been updated.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setSuccess(false)}
                className="text-xs px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Issue Another
              </button>
              <button
                onClick={() => navigate('/issued')}
                className="text-xs px-3 py-1.5 bg-white text-green-700 border border-green-300 rounded-lg hover:bg-green-50"
              >
                View Issued Books
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <div className={`rounded-2xl border shadow-md overflow-hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        {/* Section: Student Info */}
        <div className={`px-6 py-4 border-b ${isDark ? 'border-gray-700 bg-gray-750' : 'border-gray-100 bg-gray-50'}`}>
          <h3 className={`font-bold text-sm flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">1</span>
            Student Information
          </h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="studentName" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Student Full Name *
                </label>
                <input
                  id="studentName"
                  name="studentName"
                  value={form.studentName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. John Mwangi Kamau"
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-blue-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="admissionNo" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Admission Number
                </label>
                <input
                  id="admissionNo"
                  name="admissionNo"
                  value={form.admissionNo}
                  onChange={handleChange}
                  placeholder="e.g. ADM-2026-001"
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-blue-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="classForm" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Class / Form *
                </label>
                <select
                  id="classForm"
                  name="classForm"
                  value={form.classForm}
                  onChange={handleChange}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                >
                  {CLASSES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Section: Book Info */}
          <div className={`px-6 py-4 border-t border-b ${isDark ? 'border-gray-700 bg-gray-750' : 'border-gray-100 bg-gray-50'}`}>
            <h3 className={`font-bold text-sm flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">2</span>
              Book Details
            </h3>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label htmlFor="bookId" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Select Book *
              </label>
              <select
                id="bookId"
                name="bookId"
                value={form.bookId}
                onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                }`}
              >
                <option value="">— Choose a book —</option>
                {availableBooks.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.available} available)
                  </option>
                ))}
              </select>

              {/* Selected book info */}
              {selectedBook && (
                <div
                  className={`mt-3 p-3 rounded-xl ${isDark ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-100'}`}
                  style={{ animation: 'fadeUp 0.2s ease-out' }}
                >
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <p className={`font-semibold text-sm ${isDark ? 'text-blue-200' : 'text-blue-900'}`}>
                        {selectedBook.title}
                      </p>
                      <p className={`text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                        by {selectedBook.author}
                      </p>
                      <p className={`text-xs font-mono mt-0.5 ${isDark ? 'text-blue-500' : 'text-blue-500'}`}>
                        ISBN: {selectedBook.isbn || 'N/A'}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`text-sm font-bold ${selectedBook.available < 3 ? 'text-orange-500' : 'text-green-500'}`}>
                        {selectedBook.available}
                      </span>
                      <p className={`text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>available</p>
                    </div>
                  </div>
                </div>
              )}

              {availableBooks.length === 0 && (
                <p className="text-red-500 text-xs mt-2">⚠️ No books currently available for issuance.</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="issueDate" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Issue Date *
                </label>
                <input
                  type="date"
                  id="issueDate"
                  name="issueDate"
                  value={form.issueDate}
                  onChange={handleChange}
                  required
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="dueDate" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  Due / Return Date *
                </label>
                <input
                  type="date"
                  id="dueDate"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  required
                  min={form.issueDate}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mx-6 mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Actions */}
          <div className={`px-6 py-4 border-t flex gap-3 ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
            <button
              type="button"
              onClick={() => setForm({ studentName: '', admissionNo: '', classForm: 'Form 1A', bookId: '', issueDate: getTodayStr(), dueDate: getDefaultDueDate() })}
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🔄 Reset Form
            </button>
            <button
              type="submit"
              disabled={loading || availableBooks.length === 0}
              className="flex-1 py-3 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-all disabled:opacity-60 flex items-center justify-center gap-2 shadow-md"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Issuing Book...
                </>
              ) : (
                <>📤 Issue Book</>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Info card */}
      <div className={`rounded-2xl p-5 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
        <h4 className={`font-semibold text-sm mb-3 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
          ℹ️ Issuance Guidelines
        </h4>
        <ul className={`text-xs space-y-1.5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          <li>• Students may borrow up to 2 books at a time</li>
          <li>• Standard loan period is 30 days unless otherwise specified</li>
          <li>• Late returns attract a fine as per school policy</li>
          <li>• Lost or damaged books must be reported immediately</li>
          <li>• Books must be returned before a new one is issued in the same subject</li>
        </ul>
      </div>
    </div>
  );
}
