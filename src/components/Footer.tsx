import { BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  return (
    <footer className={`mt-16 border-t py-8 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
            <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Mwareni Secondary School — Library Management System
            </span>
          </div>
          <p className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
            © {new Date().getFullYear()} All rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
