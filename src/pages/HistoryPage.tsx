import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';
import {
  History as HistoryIcon,
  BookOpen,
  FileText,
  CalendarRange,
  Search,
  Inbox,
  MoreVertical,
  Eye,
  RefreshCw,
  Trash2,
  Filter,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSavedActivities, deleteActivity } from '@/lib/db';
import type { HistoryItem, SavedActivity } from '@/types';

const moduleMeta: Record<
  HistoryItem['module'],
  { label: string; icon: typeof BookOpen; color: string }
> = {
  study: { label: 'Study & Test', icon: BookOpen, color: 'text-indigo-400 bg-indigo-500/10' },
  summarizer: { label: 'Summarizer', icon: FileText, color: 'text-purple-400 bg-purple-500/10' },
  planner: { label: 'Planner', icon: CalendarRange, color: 'text-cyan-400 bg-cyan-500/10' },
};

export function HistoryPage() {
  const { history, setPage } = useApp();
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | HistoryItem['module']>('all');
  const [query, setQuery] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [localHistory, setLocalHistory] = useState<HistoryItem[]>(history);
  const [loadingDb, setLoadingDb] = useState(false);

  useEffect(() => {
    if (user?.id) {
      setLoadingDb(true);
      getSavedActivities(user.id)
        .then((dbItems) => {
          if (dbItems && dbItems.length > 0) {
            const mapped: HistoryItem[] = dbItems.map((act) => ({
              id: act.id,
              module: act.module_type,
              title: act.title,
              subtitle: act.subtitle || '',
              date: act.created_at ? act.created_at.slice(0, 10) : new Date().toISOString().slice(0, 10),
              meta: act.meta || undefined,
            }));
            // Merge unique items by title and date
            setLocalHistory((prev) => {
              const combined = [...mapped];
              for (const p of prev) {
                if (!combined.some((c) => c.title === p.title && c.date === p.date)) {
                  combined.push(p);
                }
              }
              return combined;
            });
          }
        })
        .catch((err) => console.warn('History fetch from DB warning:', err))
        .finally(() => setLoadingDb(false));
    }
  }, [user]);

  const filtered = localHistory.filter((h) => {
    if (filter !== 'all' && h.module !== filter) return false;
    if (query && !h.title.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const handleDelete = async (id: string) => {
    setLocalHistory((prev) => prev.filter((h) => h.id !== id));
    setActiveMenu(null);
    if (id.length > 10 && user?.id) {
      // UUID from DB
      await deleteActivity(id, user.id).catch((err) => console.warn('Failed to delete activity from DB:', err));
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 max-w-6xl mx-auto pb-12"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <HistoryIcon size={24} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Activity History</h1>
          <p className="text-sm text-white/60">Browse your past tests, summaries, and revision schedules.</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between backdrop-blur-md">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          <div className="flex items-center justify-center h-8 w-8 rounded-full bg-white/5 border border-white/10 shrink-0 text-white/40">
            <Filter size={14} />
          </div>
          {(['all', 'study', 'summarizer', 'planner'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                filter === f
                  ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                  : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-transparent'
              }`}
            >
              {f === 'all' ? 'All Activities' : moduleMeta[f].label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72 shrink-0">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            className="input w-full pl-10 bg-white/5 border-white/10 focus:border-indigo-500/50 transition-colors text-xs"
            placeholder="Search activities..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#121212] backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02]">
              <tr>
                <th className="px-6 py-4 font-semibold text-white/60">Activity</th>
                <th className="px-6 py-4 font-semibold text-white/60 hidden sm:table-cell">Type</th>
                <th className="px-6 py-4 font-semibold text-white/60 hidden md:table-cell">Details</th>
                <th className="px-6 py-4 font-semibold text-white/60 text-right">Date</th>
                <th className="px-4 py-4"></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.length === 0 ? (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={5}>
                      <div className="flex flex-col items-center justify-center p-16 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/5">
                          <Inbox size={28} className="text-white/40" />
                        </div>
                        <p className="text-base font-semibold text-white">No history found</p>
                        <p className="mt-1 text-sm text-white/40 max-w-sm">
                          {query ? "We couldn't find anything matching your search." : "You haven't generated anything yet. Start exploring the modules!"}
                        </p>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  filtered.map((h) => {
                    const meta = moduleMeta[h.module];
                    const Icon = meta.icon;
                    return (
                      <motion.tr
                        key={h.id}
                        variants={itemVariants}
                        initial="hidden"
                        animate="show"
                        exit="exit"
                        className="group border-b border-white/5 transition-colors hover:bg-white/[0.02] last:border-0"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.color} border border-white/5`}>
                              <Icon size={18} />
                            </div>
                            <div>
                              <p className="font-semibold text-white truncate max-w-[200px] sm:max-w-xs">{h.title}</p>
                              <p className="text-xs text-white/40 mt-0.5 truncate max-w-[200px] sm:max-w-xs">{h.subtitle}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 hidden sm:table-cell">
                          <Badge variant="neutral" className="bg-white/5 text-white/80 border-white/10">{meta.label}</Badge>
                        </td>
                        <td className="px-6 py-4 hidden md:table-cell">
                          <span className="text-white/40 text-xs">{h.meta || '—'}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-white/40 text-xs whitespace-nowrap">{h.date}</span>
                        </td>
                        <td className="px-4 py-4 relative">
                          <button 
                            onClick={() => setActiveMenu(activeMenu === h.id ? null : h.id)}
                            className="rounded-lg p-2 text-white/40 hover:bg-white/10 hover:text-white transition"
                          >
                            <MoreVertical size={16} />
                          </button>
                          
                          <AnimatePresence>
                            {activeMenu === h.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-8 top-10 z-10 w-40 overflow-hidden rounded-2xl border border-white/10 bg-[#1A1A1A] p-1 shadow-xl"
                              >
                                <button 
                                  onClick={() => {
                                    setActiveMenu(null);
                                    setPage(h.module);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-white/80 hover:bg-white/10 hover:text-white"
                                >
                                  <Eye size={14} /> Open Module
                                </button>
                                <div className="my-1 h-px w-full bg-white/10"></div>
                                <button 
                                  onClick={() => handleDelete(h.id)}
                                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10"
                                >
                                  <Trash2 size={14} /> Delete
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
