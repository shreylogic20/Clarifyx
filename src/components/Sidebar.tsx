import { useApp } from '@/context/AppContext';
import type { Page } from '@/types';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  CalendarRange,
  History,
  CreditCard,
  Settings,
  Sparkles,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface NavItem {
  id: Page;
  label: string;
  icon: typeof LayoutDashboard;
  group: 'main' | 'modules' | 'account';
}

const NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'study', label: 'Study & Test Engine', icon: BookOpen, group: 'modules' },
  { id: 'summarizer-mock', label: 'Summarizer & Notes', icon: FileText, group: 'modules' },
  { id: 'planner', label: 'Planning & Schedule', icon: CalendarRange, group: 'modules' },
  { id: 'history', label: 'History & Saved', icon: History, group: 'account' },
  { id: 'pricing', label: 'Pricing & Upgrade', icon: CreditCard, group: 'account' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'account' },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile, collapsed, onToggleCollapse }: SidebarProps) {
  const { page, setPage, plan, signedIn } = useApp();

  const go = (p: Page) => {
    setPage(p);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/[0.08] bg-ink-900/70 backdrop-blur-2xl transition-all duration-300 ease-in-out lg:static lg:translate-x-0 ${
          collapsed ? 'w-[68px]' : 'w-72'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Logo + collapse toggle */}
        <div className="flex items-center justify-between gap-2 px-3 py-5">
          <button
            onClick={() => go('dashboard')}
            className={`flex items-center gap-2.5 overflow-hidden ${collapsed ? 'justify-center w-full' : ''}`}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-400 to-violet2-500 shadow-glow">
              <Sparkles className="text-white" size={18} />
            </div>
            {!collapsed && (
              <span className="font-display text-lg font-bold tracking-tight text-ink-100 whitespace-nowrap">
                Clarifyx
              </span>
            )}
          </button>
          {!collapsed && (
            <button
              onClick={onToggleCollapse}
              className="hidden rounded-lg p-1.5 text-ink-300 transition hover:bg-white/10 hover:text-ink-100 lg:block"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          )}
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-ink-300 hover:bg-white/10 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Collapse expand button when collapsed */}
        {collapsed && (
          <button
            onClick={onToggleCollapse}
            className="mx-auto mb-2 hidden rounded-lg p-1.5 text-ink-300 transition hover:bg-white/10 hover:text-ink-100 lg:block"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen size={18} />
          </button>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 no-scrollbar">
          <NavGroup label="Overview" collapsed={collapsed}>
            {NAV.filter((n) => n.group === 'main').map((item) => (
              <NavButton
                key={item.id}
                item={item}
                active={page === item.id}
                onClick={() => go(item.id)}
                collapsed={collapsed}
              />
            ))}
          </NavGroup>

          <NavGroup label="Modules" collapsed={collapsed}>
            {NAV.filter((n) => n.group === 'modules').map((item) => (
              <NavButton
                key={item.id}
                item={item}
                active={page === item.id}
                onClick={() => go(item.id)}
                collapsed={collapsed}
              />
            ))}
          </NavGroup>

          <NavGroup label="Account" collapsed={collapsed}>
            {NAV.filter((n) => n.group === 'account').map((item) => (
              <NavButton
                key={item.id}
                item={item}
                active={page === item.id}
                onClick={() => go(item.id)}
                collapsed={collapsed}
              />
            ))}
          </NavGroup>
        </nav>

        {/* Plan card */}
        <div className="border-t border-white/[0.08] p-3">
          {collapsed ? (
            <button
      onClick={() => go('pricing')}
      className="group relative flex w-full justify-center rounded-xl bg-white/[0.04] p-2.5 transition-colors duration-200 hover:bg-white/[0.08]"
              title={`Plan: ${plan.toUpperCase()}`}
            >
              <Sparkles size={16} className="text-accent-300" />
              <span className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-lg bg-ink-800 px-2.5 py-1.5 text-xs font-semibold text-ink-100 opacity-0 shadow-panel transition group-hover:opacity-100">
                {plan.toUpperCase()} Plan — Upgrade
              </span>
            </button>
          ) : (
            <div className="card p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-ink-400">
                  Current Plan
                </span>
                <span className="chip border-accent-400/30 bg-accent-400/10 text-accent-300">
                  {plan.toUpperCase()}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-300">
                {signedIn
                  ? 'Signed in. Full access enabled.'
                  : 'Trial mode. Upgrade to unlock everything.'}
              </p>
              <button
                onClick={() => go('pricing')}
                className="btn-accent mt-3 w-full !py-2 text-xs"
              >
                Upgrade Plan
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function NavGroup({
  label,
  children,
  collapsed,
}: {
  label: string;
  children: React.ReactNode;
  collapsed: boolean;
}) {
  return (
    <div className="mb-4">
      {!collapsed && (
        <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-ink-400">
          {label}
        </p>
      )}
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function NavButton({
  item,
  active,
  onClick,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  onClick: () => void;
  collapsed: boolean;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
        collapsed ? 'justify-center' : ''
      } ${
        active
          ? 'bg-gradient-to-r from-accent-400/15 to-violet2-500/10 text-ink-100'
          : 'text-ink-300 hover:bg-white/[0.05] hover:text-ink-100'
      }`}
    >
      <Icon
        size={18}
        className={`shrink-0 ${active ? 'text-accent-300' : 'text-ink-400 group-hover:text-ink-200'}`}
      />
      {!collapsed && item.label}
      {!collapsed && active && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-400 shadow-glow" />
      )}
      {collapsed && (
        <span className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-lg bg-ink-800 px-2.5 py-1.5 text-xs font-semibold text-ink-100 opacity-0 shadow-panel transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-1">
          {item.label}
        </span>
      )}
    </button>
  );
}
