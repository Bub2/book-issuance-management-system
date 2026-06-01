import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Book } from '../data/store';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { validateBook, validateIsbn } from '../utils/validation';
import { useDebounce, usePagination } from '../utils/hooks';
import { useToast } from '../components/Toast';

const CATEGORIES = ['Literature', 'Sciences', 'Mathematics', 'Humanities', 'Languages', 'Other'];

function AddBookModal({ onClose }: { onClose: () => void }) {
  const { addBook, theme } = useApp();
  const { showToast } = useToast();
  const isDark = theme === 'dark';
  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    quantity: 1,
    available: 1,
    category: 'Literature',
    year: new Date().getFullYear(),
  });
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [isbnError, setIsbnError] = useState('');

  const validate = (): boolean => {
    const result = validateBook(form);
    const newErrors: Record<string, string> = {};
    result.errors.forEach(err => {
      if (err.includes('Title')) newErrors.title = err;
      else if (err.includes('Author')) newErrors.author = err;
      else if (err.includes('Quantity') || err.includes('Available') || err.includes('negative')) newErrors.quantity = err;
      else if (err.includes('year')) newErrors.year = err;
    });
    setErrors(newErrors);
    return result.isValid;
  };

  const handleIsbnBlur = () => {
    if (form.isbn) {
      const result = validateIsbn(form.isbn);
      setIsbnError(result.isValid ? '' : result.errors[0]);
    } else {
      setIsbnError('');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'year' || name === 'available' ? Number(value) : value,
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    addBook({ ...form, available: form.quantity });
    showToast(`"${form.title}" added to inventory`, 'success');
    setSuccess(true);
    setTimeout(() => onClose(), 1200);
  };

  return (
    <Modal onClose={onClose} title="Add New Book" isDark={isDark} className="max-w-lg">
      <div className={`px-6 py-4 border-b flex items-center justify-between ${
        isDark ? 'border-gray-700' : 'border-gray-100'
      }`}>
        <div>
          <h2 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
            📗 Add New Book
          </h2>
          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Fill in the book details below
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            isDark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-200 text-gray-500'
          }`}
        >
          ✕
        </button>
      </div>

      {success ? (
        <div className="p-8 text-center" role="status">
          <div className="text-5xl mb-3">✅</div>
          <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Book Added Successfully!
          </h3>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            "{form.title}" has been added to inventory.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="add-title" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Book Title *
              </label>
              <input
                id="add-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Mathematics for Secondary Schools"
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? 'add-title-error' : undefined}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } ${errors.title ? 'border-red-400' : ''}`}
              />
              {errors.title && <p id="add-title-error" className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="add-author" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Author *
              </label>
              <input
                id="add-author"
                name="author"
                value={form.author}
                onChange={handleChange}
                placeholder="Author name"
                aria-invalid={!!errors.author}
                aria-describedby={errors.author ? 'add-author-error' : undefined}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } ${errors.author ? 'border-red-400' : ''}`}
              />
              {errors.author && <p id="add-author-error" className="text-red-500 text-xs mt-1">{errors.author}</p>}
            </div>

            <div>
              <label htmlFor="add-isbn" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                ISBN
              </label>
              <input
                id="add-isbn"
                name="isbn"
                value={form.isbn}
                onChange={handleChange}
                onBlur={handleIsbnBlur}
                placeholder="978-x-xxx-xxxxx-x"
                className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } ${isbnError ? 'border-red-400' : ''}`}
              />
              {isbnError && <p className="text-red-500 text-xs mt-1">{isbnError}</p>}
            </div>

            <div>
              <label htmlFor="add-category" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Category
              </label>
              <select
                id="add-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                }`}
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="add-quantity" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Quantity *
              </label>
              <input
                id="add-quantity"
                name="quantity"
                type="number"
                min={1}
                value={form.quantity}
                onChange={handleChange}
                aria-invalid={!!errors.quantity}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                } ${errors.quantity ? 'border-red-400' : ''}`}
              />
              {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
            </div>

            <div>
              <label htmlFor="add-year" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Publication Year
              </label>
              <input
                id="add-year"
                name="year"
                type="number"
                min={1900}
                max={new Date().getFullYear()}
                value={form.year}
                onChange={handleChange}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                }`}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
            >
              + Add to Inventory
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function EditBookModal({ book, onClose }: { book: Book; onClose: () => void }) {
  const { updateBook, theme } = useApp();
  const { showToast } = useToast();
  const isDark = theme === 'dark';
  const [form, setForm] = useState({ ...book });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'year' || name === 'available' ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBook(form);
    showToast(`"${form.title}" updated`, 'success');
    onClose();
  };

  return (
    <Modal onClose={onClose} title="Edit Book" isDark={isDark} className="max-w-lg">
      <div className={`px-6 py-4 border-b flex items-center justify-between ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
        <h2 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>✏️ Edit Book</h2>
        <button onClick={onClose} aria-label="Close" className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-200 text-gray-500'}`}>✕</button>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="edit-title" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Book Title</label>
            <input id="edit-title" name="title" value={form.title} onChange={handleChange} required className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${isDark ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`} />
          </div>
          <div>
            <label htmlFor="edit-author" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Author</label>
            <input id="edit-author" name="author" value={form.author} onChange={handleChange} required className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${isDark ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`} />
          </div>
          <div>
            <label htmlFor="edit-isbn" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>ISBN</label>
            <input id="edit-isbn" name="isbn" value={form.isbn} onChange={handleChange} className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${isDark ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`} />
          </div>
          <div>
            <label htmlFor="edit-quantity" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Total Quantity</label>
            <input id="edit-quantity" name="quantity" type="number" min={0} value={form.quantity} onChange={handleChange} className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${isDark ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`} />
          </div>
          <div>
            <label htmlFor="edit-available" className={`block text-xs font-semibold mb-1.5 uppercase tracking-wide ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Available</label>
            <input id="edit-available" name="available" type="number" min={0} max={form.quantity} value={form.available} onChange={handleChange} className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none ${isDark ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`} />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className={`flex-1 py-2.5 rounded-xl text-sm font-medium ${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Cancel</button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700">Save Changes</button>
        </div>
      </form>
    </Modal>
  );
}

const categoryColors: Record<string, string> = {
  Literature: 'bg-purple-100 text-purple-700',
  Sciences: 'bg-green-100 text-green-700',
  Mathematics: 'bg-blue-100 text-blue-700',
  Humanities: 'bg-orange-100 text-orange-700',
  Languages: 'bg-pink-100 text-pink-700',
  Other: 'bg-gray-100 text-gray-700',
};

const categoryColorsDark: Record<string, string> = {
  Literature: 'bg-purple-900/30 text-purple-400',
  Sciences: 'bg-green-900/30 text-green-400',
  Mathematics: 'bg-blue-900/30 text-blue-400',
  Humanities: 'bg-orange-900/30 text-orange-400',
  Languages: 'bg-pink-900/30 text-pink-400',
  Other: 'bg-gray-700 text-gray-400',
};

export default function Inventory() {
  const navigate = useNavigate();
  const { books, deleteBook, theme, isAuthenticated } = useApp();
  const { showToast } = useToast();
  const isDark = theme === 'dark';
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  const debouncedSearch = useDebounce(search, 300);
  const pagination = usePagination(10);

  const filtered = books.filter(b => {
    const q = debouncedSearch.toLowerCase();
    const matchesSearch = b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.toLowerCase().includes(q);
    const matchesCat = categoryFilter === 'All' || b.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const paginatedBooks = pagination.paginatedData(filtered);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>📚 Book Inventory</h2>
          <p className={`text-sm mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {books.length} total titles · {books.reduce((s, b) => s + b.quantity, 0)} total copies
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-all shadow-md hover:shadow-lg"
            >
              <span>+</span> Add New Book
            </button>
          )}
          <button
            onClick={() => navigate('/issue-book')}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-md"
          >
            📤 Issue Book
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className={`rounded-2xl p-4 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} shadow-sm`}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input
              type="text"
              placeholder="Search by title, author, or ISBN..."
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                pagination.resetPage();
              }}
              className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                isDark
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-blue-500'
                  : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              }`}
            />
          </div>
          <select
            value={categoryFilter}
            onChange={e => {
              setCategoryFilter(e.target.value);
              pagination.resetPage();
            }}
            className={`px-4 py-2.5 rounded-xl border text-sm outline-none ${
              isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className={`flex rounded-xl border overflow-hidden ${isDark ? 'border-gray-600' : 'border-gray-200'}`}>
            {(['table', 'grid'] as const).map(m => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-2.5 text-sm transition-all ${
                  viewMode === m
                    ? 'bg-blue-600 text-white'
                    : isDark ? 'bg-gray-700 text-gray-400 hover:bg-gray-600' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                {m === 'table' ? '☰' : '⊞'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className={`rounded-2xl border overflow-hidden shadow-md ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={isDark ? 'bg-gray-750 border-b border-gray-700' : 'bg-gray-50 border-b border-gray-100'}>
                  {['Book Title', 'Author', 'ISBN', 'Category', 'Qty', 'Available', 'Status', 'Actions'].map(h => (
                    <th key={h} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-50'}`}>
                {paginatedBooks.map((book, i) => (
                  <tr
                    key={book.id}
                    className={`transition-colors ${isDark ? 'hover:bg-gray-750' : 'hover:bg-blue-50/30'}`}
                    style={{ animation: `fadeUp 0.3s ease-out ${i * 0.04}s both` }}
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {book.title}
                        </p>
                        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{book.year}</p>
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{book.author}</td>
                    <td className={`px-4 py-3 text-xs font-mono ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{book.isbn || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        isDark ? categoryColorsDark[book.category] || categoryColorsDark.Other : categoryColors[book.category] || categoryColors.Other
                      }`}>
                        {book.category}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>{book.quantity}</td>
                    <td className={`px-4 py-3 text-sm font-bold ${book.available === 0 ? 'text-red-500' : book.available < 3 ? 'text-yellow-500' : 'text-green-500'}`}>
                      {book.available}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        book.available === 0
                          ? isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-700'
                          : isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'
                      }`}>
                        {book.available === 0 ? '❌ Out of Stock' : '✅ Available'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isAuthenticated && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setEditBook(book)}
                            className={`text-xs px-2.5 py-1.5 rounded-lg transition-all ${
                              isDark ? 'bg-blue-900/30 text-blue-400 hover:bg-blue-900/50' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                            }`}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${book.title}"?`)) {
                                deleteBook(book.id);
                                showToast(`"${book.title}" deleted`, 'info');
                              }
                            }}
                            className={`text-xs px-2.5 py-1.5 rounded-lg transition-all ${
                              isDark ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50' : 'bg-red-50 text-red-600 hover:bg-red-100'
                            }`}
                          >
                            🗑️
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-4xl mb-3">📭</p>
                <p className={`font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>No books found</p>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paginatedBooks.map((book, i) => (
            <div
              key={book.id}
              className={`rounded-2xl p-4 border shadow-sm hover:shadow-md transition-all ${
                isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
              }`}
              style={{ animation: `fadeUp 0.3s ease-out ${i * 0.05}s both` }}
            >
              <div className="flex items-start justify-between mb-3">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  isDark ? categoryColorsDark[book.category] || categoryColorsDark.Other : categoryColors[book.category] || categoryColors.Other
                }`}>
                  {book.category}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  book.available === 0
                    ? isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-700'
                    : isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'
                }`}>
                  {book.available === 0 ? 'Out of Stock' : 'Available'}
                </span>
              </div>
              <div className="mb-3">
                <h4 className={`font-bold text-sm leading-snug mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {book.title}
                </h4>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{book.author}</p>
                <p className={`text-xs mt-0.5 font-mono ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{book.isbn}</p>
              </div>
              <div className={`flex items-center justify-between pt-3 border-t ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
                <div>
                  <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Available / Total</p>
                  <p className="font-bold text-sm">
                    <span className={book.available === 0 ? 'text-red-500' : 'text-green-500'}>{book.available}</span>
                    <span className={isDark ? 'text-gray-500' : 'text-gray-400'}> / {book.quantity}</span>
                  </p>
                </div>
                {isAuthenticated && (
                  <div className="flex gap-1">
                    <button onClick={() => setEditBook(book)} className={`text-xs p-1.5 rounded-lg ${isDark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>✏️</button>
                    <button onClick={() => { if (confirm(`Delete "${book.title}"?`)) { deleteBook(book.id); showToast(`"${book.title}" deleted`, 'info'); } }} className={`text-xs p-1.5 rounded-lg ${isDark ? 'hover:bg-red-900/30 text-red-400' : 'hover:bg-red-50 text-red-500'}`}>🗑️</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-16 text-center">
              <p className="text-4xl mb-3">📭</p>
              <p className={`font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>No books found</p>
            </div>
          )}
        </div>
      )}

      {filtered.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages(filtered.length)}
          total={filtered.length}
          pageSize={pagination.pageSize}
          onPageChange={(p) => pagination.goToPage(p, filtered.length)}
          onPageSizeChange={(size) => {
            pagination.setPageSize(size);
            pagination.resetPage();
          }}
        />
      )}

      {showAddModal && <AddBookModal onClose={() => setShowAddModal(false)} />}
      {editBook && <EditBookModal book={editBook} onClose={() => setEditBook(null)} />}
    </div>
  );
}
