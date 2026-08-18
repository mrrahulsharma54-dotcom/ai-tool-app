import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Compass, Heart, History, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const navItems = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'Explore', icon: Compass, path: '/tools' },
    { label: 'Favorites', icon: Heart, path: '/favorites' },
    { label: 'History', icon: History, path: '/history' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans dark:bg-slate-950">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold italic shadow-sm">
              AI
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-white hidden sm:block">
              AI Toolkit
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  location.pathname === item.path
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-400"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Admin Access</span>
                    <span className="sm:hidden">Admin</span>
                  </Link>
                )}
                <Link to="/profile" className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-100 text-xs font-bold text-blue-700 shadow-sm transition-transform hover:scale-105 dark:border-slate-800 dark:bg-blue-900 dark:text-blue-300">
                  <User className="h-4 w-4" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="hidden sm:block text-slate-400 transition-colors hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 p-1"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <div className="fixed bottom-6 left-1/2 z-50 h-14 w-[340px] max-w-[90vw] -translate-x-1/2 rounded-full border border-slate-200 bg-white/90 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] backdrop-blur-md md:hidden dark:border-slate-700 dark:bg-slate-800/90 dark:shadow-[0_20px_25px_-5px_rgba(0,0,0,0.5)]">
        <nav className="flex h-full items-center justify-around px-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center transition-colors ${
                location.pathname === item.path
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-blue-400'
              }`}
            >
              <item.icon className="mb-0.5 h-5 w-5" />
              <span className="text-[10px] font-bold uppercase">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
