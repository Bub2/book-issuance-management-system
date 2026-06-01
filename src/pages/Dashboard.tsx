import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BookOpen, CheckCircle, BookMarked, Users, Clock, AlertTriangle, Package, ArrowRight, Plus, Folder } from 'lucide-react';

const formatTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString('en-KE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme, totalBooks, availableBooks, issuedBooksCount, studentsWithBooks, activityLog, books, issuedRecords } = useApp();
  const isDark = theme === 'dark';

  const overdueCount = useMemo(() => issuedRecords.filter(r => r.status === 'overdue').length, [issuedRecords]);
  const overdueBooks = useMemo(() => issuedRecords.filter(r => r.status === 'overdue'), [issuedRecords]);
  const lowStock = useMemo(() => books.filter(b => b.available < 3 && b.available >= 0), [books]);

  const statCards = [
    { label: 'Total Books', value: totalBooks, icon: BookOpen, color: 'bg-blue-600', lightColor: 'bg-blue-50 text-blue-600', darkColor: 'bg-blue-900/30 text-blue-400' },
    { label: 'Available', value: availableBooks, icon: CheckCircle, color: 'bg-emerald-600', lightColor: 'bg-emerald-50 text-emerald-600', darkColor: 'bg-emerald-900/30 text-emerald-400' },
    { label: 'Issued Out', value: issuedBooksCount, icon: BookMarked, color: 'bg-amber-600', lightColor: 'bg-amber-50 text-amber-600', darkColor: 'bg-amber-900/30 text-amber-400' },
    { label: 'Borrowers', value: studentsWithBooks, icon: Users, color: 'bg-purple-600', lightColor: 'bg-purple-50 text-purple-600', darkColor: 'bg-purple-900/30 text-purple-400' },
  ];

  const categories = ['Literature', 'Sciences', 'Mathematics', 'Humanities', 'Languages'];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-800 p-6 sm:p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-12" />
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="text-blue-200 text-sm font-medium mb-1">Welcome back, Admin</p>
              <h2 className="text-2xl sm:text-3xl font-bold">Mwareni Secondary School</h2>
              <p className="text-blue-200 mt-1 text-sm">Library Management System</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-blue-200 text-xs mb-0.5">Today</p>
              <p className="text-white font-medium text-sm">
                {new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => navigate('/issue-book')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Issue Book
            </button>
            <button
              onClick={() => navigate('/inventory')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/15 text-white rounded-xl text-sm font-semibold hover:bg-white/25 transition-colors border border-white/20"
            >
              <BookOpen className="w-4 h-4" />
              View Inventory
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                isDark ? card.darkColor : card.lightColor
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className={`text-2xl sm:text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {card.value}
              </div>
              <div className={`text-xs font-medium mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {card.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Log */}
        <div className={`lg:col-span-2 rounded-xl border overflow-hidden ${
          isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
        }`}>
          <div className={`px-5 py-4 border-b flex items-center justify-between ${
            isDark ? 'border-slate-700' : 'border-slate-100'
          }`}>
            <div className="flex items-center gap-2">
              <Clock className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Recent Activity
              </h3>
            </div>
            <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Last 5
            </span>
          </div>
          <div>
            {activityLog.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Clock className={`w-8 h-8 mx-auto mb-2 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
                <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No recent activity</p>
              </div>
            ) : (
              activityLog.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className={`px-5 py-3.5 flex items-center gap-3 border-b last:border-0 ${
                    isDark ? 'border-slate-700/50' : 'border-slate-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    log.type === 'issue'
                      ? isDark ? 'bg-amber-900/30 text-amber-400' : 'bg-amber-50 text-amber-600'
                      : log.type === 'return'
                        ? isDark ? 'bg-emerald-900/30 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
                        : isDark ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {log.type === 'issue' ? <BookMarked className="w-4 h-4" /> : log.type === 'return' ? <CheckCircle className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {log.description}
                    </p>
                    <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      {formatTime(log.timestamp)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Overdue Alert */}
          {overdueCount > 0 && (
            <div className={`rounded-xl border p-4 ${
              isDark ? 'bg-red-900/10 border-red-800/50' : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <h4 className="font-semibold text-sm text-red-600 dark:text-red-400">Overdue Books</h4>
              </div>
              <div className="text-3xl font-bold text-red-500 mb-2">{overdueCount}</div>
              <div className="space-y-1.5">
                {overdueBooks.slice(0, 3).map(r => (
                  <div key={r.id} className="flex items-center justify-between text-xs">
                    <span className={`truncate ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{r.studentName}</span>
                    <span className={`shrink-0 ml-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{r.classForm}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/issued')}
                className="mt-3 text-xs font-medium text-red-500 hover:text-red-600 inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Low Stock */}
          {lowStock.length > 0 && (
            <div className={`rounded-xl border p-4 ${
              isDark ? 'bg-amber-900/10 border-amber-800/50' : 'bg-amber-50 border-amber-200'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-4 h-4 text-amber-500" />
                <h4 className="font-semibold text-sm text-amber-600 dark:text-amber-400">Low Stock</h4>
              </div>
              <div className="space-y-1.5">
                {lowStock.slice(0, 4).map(b => (
                  <div key={b.id} className="flex items-center justify-between text-xs">
                    <span className={`truncate ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {b.title.length > 24 ? b.title.slice(0, 24) + '…' : b.title}
                    </span>
                    <span className={`shrink-0 ml-2 font-semibold px-1.5 py-0.5 rounded ${
                      isDark ? 'bg-amber-900/30 text-amber-400' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {b.available} left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category Breakdown */}
          <div className={`rounded-xl border p-4 ${
            isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-2 mb-4">
              <Folder className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              <h4 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>By Category</h4>
            </div>
            {categories.map(cat => {
              const count = books.filter(b => b.category === cat).reduce((s, b) => s + b.quantity, 0);
              const pct = Math.round((count / totalBooks) * 100) || 0;
              return (
                <div key={cat} className="mb-3 last:mb-0">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>{cat}</span>
                    <span className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{count}</span>
                  </div>
                  <div className={`w-full rounded-full h-1.5 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                    <div className="h-1.5 rounded-full bg-blue-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
