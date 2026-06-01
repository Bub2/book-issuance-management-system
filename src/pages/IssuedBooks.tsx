import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { IssuedRecord } from '../data/store';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { useDebounce, usePagination } from '../utils/hooks';
import { useToast } from '../components/Toast';

function ReturnConfirmModal({
  record,
  onConfirm,
  onClose,
}: {
  record: IssuedRecord;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  return (
    <Modal onClose={onClose} title="Return Book" isDark={isDark} className="max-w-sm p-6">
      <div className="text-center mb-5">
        <div className="text-5xl mb-3" aria-hidden="true">📥</div>
        <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Return Book
        </h3>
        <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Are you sure you want to mark this book as returned?
        </p>
      </div>
      <div className={`rounded-xl p-4 mb-5 ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
        <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {record.bookTitle}
        </p>
        <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Borrower: {record.studentName} · {record.classForm}
        </p>
        <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Due: {record.dueDate}
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={onClose}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium ${
            isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-green-600 text-white hover:bg-green-700"
        >
          ✅ Confirm Return
        </button>
      </div>
    </Modal>
  );
}

const STATUS_COLORS = {
  active: {
    light: 'bg-blue-100 text-blue-700',
    dark: 'bg-blue-900/30 text-blue-400',
  },
  overdue: {
    light: 'bg-red-100 text-red-700',
    dark: 'bg-red-900/30 text-red-400',
  },
  returned: {
    light: 'bg-green-100 text-green-700',
    dark: 'bg-green-900/30 text-green-400',
  },
};

const STATUS_LABELS = {
  active: '🕐 On Time',
  overdue: '⚠️ Overdue',
  returned: '✅ Returned',
};

export default function IssuedBooks() {
  const navigate = useNavigate();
  const { issuedRecords, returnBook, theme, isAuthenticated } = useApp();
  const { showToast } = useToast();
  const isDark = theme === 'dark';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'overdue' | 'returned'>('all');
  const [classFilter, setClassFilter] = useState('All');
  const [returnRecord, setReturnRecord] = useState<IssuedRecord | null>(null);

  const debouncedSearch = useDebounce(search, 300);
  const pagination = usePagination(10);

  const classes = ['All', ...Array.from(new Set(issuedRecords.map(r => r.classForm))).sort()];

  const filtered = issuedRecords.filter(r => {
    const q = debouncedSearch.toLowerCase();
    const matchSearch =
      r.studentName.toLowerCase().includes(q) ||
      r.bookTitle.toLowerCase().includes(q) ||
      r.admissionNo.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchClass = classFilter === 'All' || r.classForm === classFilter;
    return matchSearch && matchStatus && matchClass;
  });

  const paginatedRecords = pagination.paginatedData(filtered);

  const active = issuedRecords.filter(r => r.status === 'active').length;
  const overdue = issuedRecords.filter(r => r.status === 'overdue').length;
  const returned = issuedRecords.filter(r => r.status === 'returned').length;

  const handleReturn = async () => {
    if (returnRecord) {
      await returnBook(returnRecord.id);
      showToast(`"${returnRecord.bookTitle}" returned by ${returnRecord.studentName}`, 'success');
      setReturnRecord(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            📋 Issued Books / Students
          </h2>
          <p className={`text-sm mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {issuedRecords.length} total records
          </p>
        </div>
        <button
          onClick={() => navigate('/issue-book')}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-md"
        >
          ➕ Issue New Book
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Active', count: active, color: isDark ? 'bg-blue-900/30 border-blue-800 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-700', icon: '🕐', filter: 'active' as const },
          { label: 'Overdue', count: overdue, color: isDark ? 'bg-red-900/30 border-red-800 text-red-300' : 'bg-red-50 border-red-200 text-red-700', icon: '⚠️', filter: 'overdue' as const },
          { label: 'Returned', count: returned, color: isDark ? 'bg-green-900/30 border-green-800 text-green-300' : 'bg-green-50 border-green-200 text-green-700', icon: '✅', filter: 'returned' as const },
        ].map(s => (
          <button
            key={s.label}
            onClick={() => setStatusFilter(statusFilter === s.filter ? 'all' : s.filter)}
            className={`rounded-xl p-3 sm:p-4 border text-left transition-all ${s.color} ${
              statusFilter === s.filter ? 'ring-2 ring-offset-1 ring-blue-500' : ''
            } hover:opacity-80`}
          >
            <div className="text-lg sm:text-2xl mb-1">{s.icon}</div>
            <div className="text-xl sm:text-2xl font-bold">{s.count}</div>
            <div className="text-xs font-medium">{s.label}</div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className={`rounded-2xl p-4 border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} shadow-sm`}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input
              type="text"
              placeholder="Search by student name, book, or admission no..."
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
            value={classFilter}
            onChange={e => {
              setClassFilter(e.target.value);
              pagination.resetPage();
            }}
            className={`px-4 py-2.5 rounded-xl border text-sm outline-none ${
              isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}
          >
            {classes.map(c => <option key={c}>{c}</option>)}
          </select>
          {statusFilter !== 'all' && (
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-2 rounded-xl text-sm ${isDark ? 'bg-gray-700 text-gray-400 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Clear Filter ✕
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className={`rounded-2xl border overflow-hidden shadow-md ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className={isDark ? 'bg-gray-750 border-b border-gray-700' : 'bg-gray-50 border-b border-gray-100'}>
                {['#', 'Student', 'Adm No.', 'Class / Form', 'Book Title', 'Issue Date', 'Due Date', 'Status', 'Actions'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-50'}`}>
              {paginatedRecords.map((record, i) => (
                <tr
                  key={record.id}
                  className={`transition-colors ${isDark ? 'hover:bg-gray-750' : 'hover:bg-blue-50/30'}`}
                  style={{ animation: `fadeUp 0.3s ease-out ${i * 0.04}s both` }}
                >
                  <td className={`px-4 py-3 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                        isDark ? 'bg-blue-800 text-blue-200' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {record.studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {record.studentName}
                      </span>
                    </div>
                  </td>
                  <td className={`px-4 py-3 text-xs font-mono ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {record.admissionNo}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
                      isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {record.classForm}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <span className="line-clamp-2">{record.bookTitle}</span>
                  </td>
                  <td className={`px-4 py-3 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {record.issueDate}
                  </td>
                  <td className={`px-4 py-3 text-xs ${
                    record.status === 'overdue' ? 'text-red-500 font-semibold' : isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {record.status === 'returned' ? (
                      <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>—</span>
                    ) : (
                      record.dueDate
                    )}
                    {record.returnDate && (
                      <div className={`text-xs mt-0.5 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                        Returned: {record.returnDate}
                      </div>
                    )}
                    {record.fine != null && record.fine > 0 && (
                      <div className={`text-xs mt-0.5 font-semibold ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                        Fine: KES {record.fine}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      isDark
                        ? STATUS_COLORS[record.status].dark
                        : STATUS_COLORS[record.status].light
                    }`}>
                      {STATUS_LABELS[record.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {isAuthenticated && record.status !== 'returned' && (
                      <button
                        onClick={() => setReturnRecord(record)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                          isDark
                            ? 'bg-green-900/30 text-green-400 hover:bg-green-900/50'
                            : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                      >
                        📥 Return
                      </button>
                    )}
                    {record.status === 'returned' && (
                      <span className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-4xl mb-3">📭</p>
              <p className={`font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>No records found</p>
              <p className={`text-sm mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                Try adjusting your search or filters
              </p>
            </div>
          )}
        </div>
        {filtered.length > 0 && (
          <div className={`px-4 py-3 border-t text-xs ${isDark ? 'border-gray-700 text-gray-500' : 'border-gray-100 text-gray-400'}`}>
            Showing {Math.min((pagination.page - 1) * pagination.pageSize + 1, filtered.length)}-{Math.min(pagination.page * pagination.pageSize, filtered.length)} of {filtered.length} records
          </div>
        )}
      </div>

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

      {returnRecord && (
        <ReturnConfirmModal
          record={returnRecord}
          onConfirm={handleReturn}
          onClose={() => setReturnRecord(null)}
        />
      )}
    </div>
  );
}
