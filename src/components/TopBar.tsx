import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import type { Page } from '@/types';
import {
  Sparkles,
  BookOpen,
  FileText,
  CalendarRange,
  History,
  CreditCard,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronDown,
} from 'lucide-react';

interface NavPill {
  id: Page;
  label: string;
  icon: typeof BookOpen;
}

const NAV_PILLS: NavPill[] = [
  { id: 'study', label: 'Study & Test', icon: BookOpen },
  { id: 'summarizer-mock', label: 'Summarizer', icon: FileText },
  { id: 'planner', label: 'Planner', icon: CalendarRange },
  { id: 'history', label: 'History', icon: History },
  { id: 'pricing', label: 'Pricing', icon: CreditCard },
];

export function TopBar() {
  const { page, setPage } = useApp();
  const { user, signedIn, userName, userEmail, trialRemaining, plan, signOut, openAuthModal } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const showTrial = plan === 'free' && trialRemaining > 0;

  const navigateTo = (p: Page) => {
    setPage(p);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080808]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo linking to Landing Page '/' */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateTo('landing')}
            className="group flex items-center gap-2.5 transition-transform hover:scale-[1.02]"
            title="Clarifyx Home"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 shadow-[0_0_15px_rgba(99,102,241,0.35)]">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Clarifyx
            </span>
          </button>
        </div>

        {/* Center: Desktop Navigation Pills */}
        <nav className="hidden md:flex items-center">
          <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#121212]/90 p-1 shadow-inner backdrop-blur-md">
            {NAV_PILLS.map((item) => {
              const Icon = item.icon;
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'border border-white/15 bg-white/15 text-white shadow-sm'
                      : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon
                    size={14}
                    className={isActive ? 'text-indigo-400' : 'text-white/50'}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right: Trial & Account Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {showTrial && (
            <button
              onClick={() => openAuthModal('signup')}
              className="hidden lg:flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/20"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
              </span>
              <span>{trialRemaining} Actions Left</span>
            </button>
          )}

          {/* Account / Settings Menu */}
          {signedIn ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                  page === 'settings'
                    ? 'border-indigo-500/50 bg-indigo-500/20 text-white shadow-sm'
                    : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-[10px] font-bold text-white shadow-sm">
                  {userName.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="max-w-[100px] truncate text-xs font-medium">
                  {userName.split(' ')[0] || 'Account'}
                </span>
                <ChevronDown
                  size={13}
                  className={`text-white/40 transition-transform duration-200 ${
                    userMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* User Dropdown */}
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-11 z-20 w-56 rounded-2xl border border-white/10 bg-[#121212] p-2 shadow-2xl backdrop-blur-2xl">
                    <div className="border-b border-white/5 px-3 py-2">
                      <div className="flex items-center justify-between">
                        <p className="truncate text-xs font-bold text-white">
                          {userName || 'ClarifyX User'}
                        </p>
                        <span className="rounded-full bg-indigo-500/15 text-indigo-300 px-2 py-0.5 text-[9px] font-bold uppercase">
                          {plan}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-white/40 mt-0.5">
                        {userEmail || user?.email}
                      </p>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigateTo('settings');
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/5 hover:text-white"
                      >
                        <Settings size={14} className="text-white/50" />
                        <span>Settings</span>
                      </button>
                    </div>

                    <div className="border-t border-white/5 pt-1">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          signOut();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateTo('settings')}
                className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10"
              >
                <Settings size={14} className="text-white/60" />
                <span>Settings</span>
              </button>

              <button
                onClick={() => openAuthModal('signin')}
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-black transition-all hover:opacity-90 shadow-sm"
              >
                Sign In
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden rounded-xl border border-white/10 bg-white/5 p-2 text-white/70 hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0A0A0A] p-4 shadow-2xl">
          <div className="flex flex-col gap-1.5">
            {NAV_PILLS.map((item) => {
              const Icon = item.icon;
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                    isActive
                      ? 'border border-indigo-500/40 bg-indigo-500/15 text-white'
                      : 'text-white/70 hover:bg-white/5'
                  }`}
                >
                  <Icon
                    size={16}
                    className={isActive ? 'text-indigo-400' : 'text-white/50'}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => navigateTo('settings')}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                page === 'settings'
                  ? 'border border-indigo-500/40 bg-indigo-500/15 text-white'
                  : 'text-white/70 hover:bg-white/5'
              }`}
            >
              <Settings size={16} className="text-white/50" />
              <span>Settings</span>
            </button>

            {signedIn && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2.5 text-xs font-bold text-rose-400 mt-2"
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
