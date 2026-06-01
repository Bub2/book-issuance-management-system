import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BookOpen, Sun, Moon, Menu, X, LogOut, User, LayoutDashboard, BookMarked, ClipboardList, PlusCircle, Settings } from 'lucide-react';
import LoginModal from './LoginModal';

const navLinks = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/inventory', label: 'Inventory', icon: BookMarked },
  { path: '/issued', label: 'Issued', icon: ClipboardList },
  { path: '/issue-book', label: 'Issue', icon: PlusCircle },
  { path: '/settings', label: 'Settings', icon: Settings },
] as const;

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, isAuthenticated, logout, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const isDark = theme === 'dark';
  const currentPath = location.pathname;

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 border-b ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isDark ? 'bg-blue-600' : 'bg-blue-600'
              }`}>
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className={`font-semibold text-sm leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Mwareni Secondary
                </h1>
                <p className={`text-[11px] leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Library Management
                </p>
              </div>
              <div className="sm:hidden">
                <h1 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  BIMS
                </h1>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-0.5">
              {navLinks.map(link => {
                const Icon = link.icon;
                const isActive = currentPath === link.path;
                return (
                  <button
                    key={link.path}
                    onClick={() => navigate(link.path)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? isDark ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-900'
                        : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                title={isDark ? 'Light mode' : 'Dark mode'}
                className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                  isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-yellow-400' : 'hover:bg-slate-100 text-slate-500 hover:text-amber-500'
                }`}
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {isAuthenticated ? (
                <div className="hidden sm:flex items-center gap-2">
                  <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                    isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-50 text-slate-600'
                  }`}>
                    <User className="w-3.5 h-3.5" />
                    <span className="max-w-[120px] truncate">{user?.email || 'Admin'}</span>
                  </div>
                  <button
                    onClick={logout}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      isDark ? 'hover:bg-red-900/30 text-slate-400 hover:text-red-400' : 'hover:bg-red-50 text-slate-500 hover:text-red-500'
                    }`}
                    title="Logout"
                    aria-label="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isDark ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Login
                </button>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`md:hidden w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                  isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'
                }`}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className={`md:hidden border-t ${isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'}`}>
            <div className="px-4 py-2 space-y-1">
              {navLinks.map(link => {
                const Icon = link.icon;
                const isActive = currentPath === link.path;
                return (
                  <button
                    key={link.path}
                    onClick={() => { navigate(link.path); setMobileOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? isDark ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-900'
                        : isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </button>
                );
              })}
              <div className={`border-t pt-2 mt-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                {isAuthenticated ? (
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {user?.email}
                    </span>
                    <button
                      onClick={() => { logout(); setMobileOpen(false); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setShowLogin(true); setMobileOpen(false); }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium bg-blue-600 text-white"
                  >
                    <User className="w-4 h-4" />
                    Login
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  );
}
