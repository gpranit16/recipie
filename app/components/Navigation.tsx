'use client';

import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Info, User, Bookmark, LayoutDashboard, LogOut, LogIn, Menu, X } from 'lucide-react';

export default function Navigation() {
  const { user, profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      // The signOut function will handle the redirect
    } catch (error) {
      console.error('Error signing out:', error);
      alert('Failed to sign out. Please try again.');
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mt-4 flex items-center justify-between rounded-3xl border border-white/30 bg-white/80 px-6 py-3 shadow-lg backdrop-blur-xl dark:bg-black/40 dark:border-white/10"
        >
          <Link href="/" className="group flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-rose-500 shadow ring-1 ring-black/10">
              <span className="text-lg font-bold tracking-wide text-white">RS</span>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity bg-[radial-gradient(circle_at_30%_30%,white,transparent_60%)]" />
            </div>
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-rose-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">RecipeShare</span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            <Link href="/recipes/search" className="nav-link flex items-center gap-1">
              <Search className="h-4 w-4" /> <span>Search</span>
            </Link>
            <Link href="/about" className="nav-link flex items-center gap-1">
              <Info className="h-4 w-4" /> <span>About</span>
            </Link>
            {user ? (
              <>
                <Link href="/dashboard" className="nav-link flex items-center gap-1">
                  <LayoutDashboard className="h-4 w-4" /> <span>Dashboard</span>
                </Link>
                <Link href="/profile/saved" className="nav-link flex items-center gap-1">
                  <Bookmark className="h-4 w-4" /> <span>Saved</span>
                </Link>
                <Link href="/profile" className="nav-link flex items-center gap-1">
                  <User className="h-4 w-4" /> <span>Profile</span>
                </Link>
                <div className="flex items-center gap-2 pl-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow ring-2 ring-white/40">
                    {profile?.user_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    {profile?.user_name || user.email?.split('@')[0]}
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow transition hover:shadow-lg hover:scale-[1.03]"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/signin" className="nav-link flex items-center gap-1">
                  <LogIn className="h-4 w-4" /> <span>Sign In</span>
                </Link>
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-rose-600 px-6 py-2 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl hover:scale-[1.04]"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl p-2 text-gray-700 hover:bg-white/60 md:hidden dark:text-gray-200"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </motion.div>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden mt-4 rounded-2xl border border-white/30 bg-white/80 p-6 shadow-xl backdrop-blur-xl dark:bg-black/50"
            >
              <div className="flex flex-col gap-4">
                <Link href="/recipes/search" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  <Search className="h-4 w-4" /> <span>Search</span>
                </Link>
                <Link href="/about" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  <Info className="h-4 w-4" /> <span>About</span>
                </Link>
                {user ? (
                  <>
                    <Link href="/dashboard" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                      <LayoutDashboard className="h-4 w-4" /> <span>Dashboard</span>
                    </Link>
                    <Link href="/profile/saved" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                      <Bookmark className="h-4 w-4" /> <span>Saved</span>
                    </Link>
                    <Link href="/profile" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                      <User className="h-4 w-4" /> <span>Profile</span>
                    </Link>
                    <div className="flex items-center gap-3 pt-4 border-t border-white/30">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow ring-2 ring-white/40">
                        {profile?.user_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{profile?.user_name || user.email?.split('@')[0]}</span>
                    </div>
                    <button
                      onClick={() => { handleSignOut(); setMobileMenuOpen(false); }}
                      className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow transition hover:shadow-lg"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/signin" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                      <LogIn className="h-4 w-4" /> <span>Sign In</span>
                    </Link>
                    <Link
                      href="/auth/signup"
                      className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-rose-600 px-6 py-2 text-sm font-semibold text-white shadow-lg"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}

