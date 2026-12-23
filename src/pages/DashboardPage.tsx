import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Badge } from '@/components/ui/Badge';
import {
  BookOpen,
  FileText,
  CalendarRange,
  TrendingUp,
  Target,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  FileStack,
  Inbox,
  Clock,
  Zap,
  ChevronRight,
  Upload,
  Cpu,
  Rocket,
  Play,
  FileText as DocIcon,
  Brain,
  CalendarDays,
  CircleDot,
} from 'lucide-react';

const moduleCards = [
  {
    id: 'study' as const,
    title: 'Study & Test Engine',
    desc: 'Upload notes, ask doubts, generate online & handwritten tests, and get deep analytics.',
    icon: BookOpen,
    gradient: 'from-accent-400/20 to-accent-600/10',
    iconColor: 'text-accent-300',
  },
  {
    id: 'summarizer' as const,
    title: 'Summarizer & Notes Engine',
    desc: 'Turn any document, PDF, or link into bullet points, 1-page summaries, or deep technical notes.',
    icon: FileText,
    gradient: 'from-violet2-500/20 to-violet2-500/10',
    iconColor: 'text-violet2-400',
  },
  {
    id: 'planner' as const,
    title: 'Planning & Schedule Engine',
    desc: 'Set a goal, timeframe, and daily hours — get an auto-generated daily schedule and milestone checklist.',
    icon: CalendarRange,
    gradient: 'from-emerald2-500/20 to-emerald2-500/10',
    iconColor: 'text-emerald2-400',
  },
];

const steps = [
  {
    num: '01',
    title: 'Upload & Paste',
    desc: 'Drop in your lecture notes, PDFs, links, or raw text. Clarifyx ingests it all instantly.',
    icon: Upload,
  },
  {
    num: '02',
    title: 'AI Processing',
    desc: 'Our advanced AI engine analyzes your material — extracting key concepts, generating questions, and building plans.',
    icon: Cpu,
  },
  {
    num: '03',
    title: 'Instant Action Steps',
    desc: 'Get summaries, tests, schedules, and revision plans you can act on immediately.',
    icon: Rocket,
  },
];

const previewTabs = [
  { id: 'summarizer' as const, label: 'Summarizer', icon: DocIcon },
  { id: 'study' as const, label: 'Study & Test', icon: Brain },
  { id: 'planner' as const, label: 'Planner', icon: CalendarDays },
];

export function DashboardPage() {
  const { setPage, history, plan, signedIn, trialRemaining } = useApp();

  const lastActivity = history[0];

  return (
    <div className="relative min-h-full space-y-12 bg-transparent">

      <div className="relative z-10 space-y-12">
        {/* ===== HERO ===== */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-pink-ambient p-8 animate-fade-in-up sm:p-14">

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            {/* Pink Flamingo badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-flamingo-500/30 bg-flamingo-500/10 px-3 py-1.5 text-xs font-semibold text-flamingo-400 shadow-pink-glow">
              <Sparkles size={13} className="animate-sparkle" />
              Powered by Pink Flamingo 🦩
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-ink-100 sm:text-5xl">
              Transform Complex Notes into{' '}
              <span className="bg-gradient-to-r from-gray-900 via-gray-700 to-gray-500 dark:from-ink-300 dark:via-white dark:to-ink-400 bg-clip-text text-transparent">
                Actionable Mastery
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-300">
              Clarifyx turns your documents, lectures, and study goals into AI-powered
              summaries, tests, and personalized schedules — all in one sleek workspace.
            </p>


          </div>
        </section>

        {/* ===== TOOL SECTIONS (Vertical Stack) ===== */}
        <section className="space-y-16 animate-fade-in-up" style={{ animationDelay: '80ms' }}>

          {/* Section 1: Study & Test Preview */}
          <div className="flex flex-col gap-6">
            <div className="flex items-end justify-between px-10">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink-100">Study & Test Preview</h2>
                <p className=" mt-1.5 text-sm text-ink-400">Generate tests and verify your knowledge.</p>
              </div>
            </div>
            <div className="card-strong overflow-hidden p-6 sm:p-8">
              <PreviewStudy />
            </div>
          </div>

          {/* Section 2: Summarizer */}
          <div className="flex flex-col gap-6">
            <div className="flex items-end justify-between px-10">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink-100">Summarizer</h2>
                <p className="mt-1.5 text-sm text-ink-400">Distill complex notes into actionable insights.</p>
              </div>
              <button
                onClick={() => setPage('summarizer-mock')}
                className="group flex items-center gap-1.5 text-xs font-semibold text-flamingo-400 transition hover:text-flamingo-300"
              >
                Open Module <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="card-strong overflow-hidden p-6 sm:p-8">
              <PreviewSummarizer />
            </div>
          </div>

          {/* Section 3: Planner */}
          <div className="flex flex-col gap-6">
            <div className="flex items-end justify-between px-10">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink-100">Planner</h2>
                <p className="mt-1.5 text-sm text-ink-400">Organize your revision schedule effectively.</p>
              </div>
              <button
                onClick={() => setPage('planner')}
                className="group flex items-center gap-1.5 text-xs font-semibold text-flamingo-400 transition hover:text-flamingo-300"
              >
                Open Module <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="card-strong overflow-hidden p-6 sm:p-8">
              <PreviewPlanner />
            </div>
          </div>

        </section>

        {/* ===== 3-STEP PROCESS GRID ===== */}
        <section className="animate-fade-in-up" style={{ animationDelay: '140ms' }}>
          <div className="mb-6 text-center">
            <h2 className="section-title">How Clarifyx Works</h2>
            <p className="mt-1.5 text-sm text-ink-400">Three steps from raw notes to actionable mastery.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="gradient-border group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-200 hover:-translate-y-0.5"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  {/* Step number watermark */}
                  <span className="pointer-events-none absolute -right-2 -top-4 font-display text-7xl font-bold text-white/[0.03] transition group-hover:text-flamingo-500/10">
                    {step.num}
                  </span>

                  <div className="relative z-10">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-flamingo-500/15 to-violet2-500/10 text-flamingo-400 transition-transform duration-300 group-hover:scale-110">
                      <Icon size={22} />
                    </div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-widest text-flamingo-400">
                      Step {step.num}
                    </p>
                    <h3 className="font-display text-lg font-bold tracking-tight text-ink-100">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-300">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ===== STAT ROW ===== */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <StatCard icon={<Target size={18} />} label="Plan" value={plan.toUpperCase()} accent="accent" />
          <StatCard icon={<Sparkles size={18} />} label="Trial Actions Left" value={signedIn ? 'Unlimited' : `${trialRemaining} / 3`} accent="amber" />
          <StatCard icon={<FileStack size={18} />} label="Saved Items" value={`${history.length}`} accent="violet" />
          <StatCard icon={<TrendingUp size={18} />} label="Last Activity" value={lastActivity ? lastActivity.title.slice(0, 18) : '—'} accent="emerald" />
        </section>

        {/* ===== FEATURE LAUNCHPADS ===== */}
        <section className="animate-fade-in-up" style={{ animationDelay: '260ms' }}>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="section-title">Feature Launchpads</h2>
              <p className="mt-1 text-sm text-ink-400">Jump straight into any module.</p>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {moduleCards.map((m, i) => {
              const Icon = m.icon;
              const count = history.filter((h) => h.module === m.id).length;
              return (
                <button
                  key={m.id}
                  onClick={() => setPage(m.id)}
                  className="group card relative overflow-hidden p-6 text-left transition-colors duration-200 hover:-translate-y-0.5 hover:border-pink-500/30 hover:bg-white/[0.05]"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {/* Live status badge */}
                  <div className="relative mb-4 flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${m.gradient} ${m.iconColor}`}>
                      <Icon size={22} />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald2-500/30 bg-emerald2-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald2-400">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald2-400" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald2-400" />
                      </span>
                      {count > 0 ? `${count} saved` : 'Ready'}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold tracking-tight text-ink-100">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-300">{m.desc}</p>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-flamingo-400 opacity-0 transition-all duration-300 group-hover:opacity-100">
                    Open module
                    <ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ===== RECENT ACTIVITY + QUICK REVISION ===== */}
        <section className="grid gap-4 lg:grid-cols-3 animate-fade-in-up" style={{ animationDelay: '320ms' }}>



        </section>

        {/* ===== FAQ SECTION ===== */}
        <section className="animate-fade-in-up" style={{ animationDelay: '380ms' }}>
          <div className="mb-6 text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900 dark:text-ink-100">
              Frequently Asked Questions
            </h2>
            <p className="mt-1.5 text-sm text-gray-600 dark:text-ink-400">
              Everything you need to know about Clarifyx.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                q: 'What types of documents can I upload?',
                a: 'You can upload PDFs, Word documents, text files, or simply paste raw text and URLs. Clarifyx handles it all instantly.',
              },
              {
                q: 'How does the AI grading work?',
                a: 'Our intelligent AI engine analyzes your handwritten or typed answers against the core concepts of your material to provide accurate scoring and feedback.',
              },
              {
                q: 'Can I export my revision schedules?',
                a: 'Yes, you can export your AI-generated schedules directly to Google Calendar, Apple Calendar, or download them as a PDF.',
              },
              {
                q: 'Is my data private and secure?',
                a: 'Absolutely. Your uploads and notes are encrypted and only accessible by you. We never use your personal study data to train public models.',
              },
            ].map((faq, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-white/5 dark:bg-white/[0.02] dark:shadow-none dark:hover:bg-white/[0.04]"
              >
                <h3 className="font-display text-base font-bold text-gray-900 dark:text-ink-100">
                  {faq.q}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-ink-300">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== PRE-FOOTER / FOOTER ===== */}
        <footer className="mt-16 overflow-hidden rounded-3xl border border-gray-200 bg-gray-50 pt-12 dark:border-white/10 dark:bg-ink-950/40 animate-fade-in-up" style={{ animationDelay: '440ms' }}>
          <div className="px-8 pb-12 sm:px-12">
            <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
              {/* Brand Col */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <img
                    src="/clarifyx-logo.png"
                    alt="Clarifyx"
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <span className="font-display text-xl font-bold tracking-tight text-gray-900 dark:text-ink-100">
                    Clarifyx
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-ink-400">
                  The ultimate AI-powered workspace to transform your raw notes into actionable mastery. Study smarter, not harder.
                </p>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-flamingo-500/30 bg-flamingo-500/10 px-3 py-1.5 text-xs font-semibold text-flamingo-400 shadow-pink-glow">
                  <Sparkles size={13} className="animate-sparkle" />
                  Powered by Pink Flamingo 🦩
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-ink-100">
                  Quick Links
                </h4>
                <ul className="space-y-3 text-sm text-gray-600 dark:text-ink-400">
                  <li><button onClick={() => setPage('dashboard')} className="transition hover:text-accent-400">Dashboard</button></li>
                  <li><button onClick={() => setPage('study')} className="transition hover:text-accent-400">Study Engine</button></li>
                  <li><button onClick={() => setPage('summarizer-mock')} className="transition hover:text-accent-400">Summarizer</button></li>
                  <li><button onClick={() => setPage('planner')} className="transition hover:text-accent-400">Planner</button></li>
                </ul>
              </div>

              {/* Support */}
              <div>
                <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-ink-100">
                  Support
                </h4>
                <ul className="space-y-3 text-sm text-gray-600 dark:text-ink-400">
                  <li><a href="#" className="transition hover:text-accent-400">Help Center</a></li>
                  <li><a href="#" className="transition hover:text-accent-400">Documentation</a></li>
                  <li><a href="#" className="transition hover:text-accent-400">API Status</a></li>
                  <li><a href="#" className="transition hover:text-accent-400">Community</a></li>
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-ink-100">
                  Connect
                </h4>
                <ul className="space-y-3 text-sm text-gray-600 dark:text-ink-400">
                  <li><a href="#" className="transition hover:text-accent-400">Contact Support</a></li>
                  <li><a href="#" className="transition hover:text-accent-400">Twitter / X</a></li>
                  <li><a href="#" className="transition hover:text-accent-400">LinkedIn</a></li>
                  <li><a href="#" className="transition hover:text-accent-400">Discord</a></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-8 py-6 sm:flex-row sm:px-12 dark:border-white/10">
            <p className="text-xs text-gray-500 dark:text-ink-500">
              © {new Date().getFullYear()} Clarifyx isn't human. It can make mistakes, so double-check it.
            </p>
            <div className="flex items-center gap-6 text-xs text-gray-500 dark:text-ink-500">
              <a href="#" className="transition hover:text-gray-900 dark:hover:text-ink-200">Privacy Policy</a>
              <a href="#" className="transition hover:text-gray-900 dark:hover:text-ink-200">Terms of Service</a>
              <a href="#" className="transition hover:text-gray-900 dark:hover:text-ink-200">Cookie Policy</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

/* ===== Preview card mock content ===== */

function PreviewSummarizer() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-white/5 bg-ink-950/40 p-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">Input</p>
        <div className="space-y-1.5">
          <div className="h-2.5 w-full rounded bg-white/5" />
          <div className="h-2.5 w-11/12 rounded bg-white/5" />
          <div className="h-2.5 w-4/5 rounded bg-white/5" />
          <div className="h-2.5 w-full rounded bg-white/5" />
          <div className="h-2.5 w-3/4 rounded bg-white/5" />
        </div>
      </div>
      <div className="rounded-xl border border-flamingo-500/15 bg-flamingo-500/[0.03] p-4">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-flamingo-400">
          <Sparkles size={12} /> AI Summary
        </p>
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-flamingo-400" />
            <div className="h-2.5 w-full rounded bg-white/8" />
          </div>
          <div className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-flamingo-400" />
            <div className="h-2.5 w-10/12 rounded bg-white/8" />
          </div>
          <div className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-flamingo-400" />
            <div className="h-2.5 w-9/12 rounded bg-white/8" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewStudy() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-white/5 bg-ink-950/40 p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-400">Question 1 of 5</span>

        </div>
        <div className="h-3 w-3/4 rounded bg-white/8" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          {['A', 'B', 'C', 'D'].map((opt, i) => (
            <div
              key={opt}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${i === 1 ? 'border-flamingo-500/40 bg-flamingo-500/10 text-flamingo-300' : 'border-white/5 bg-white/[0.02] text-ink-400'
                }`}
            >
              <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold ${i === 1 ? 'border-flamingo-400 bg-flamingo-400 text-ink-950' : 'border-white/20'}`}>
                {opt}
              </span>
              <div className="h-2 w-16 rounded bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PreviewPlanner() {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-ink-950/40 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald2-500/15 text-emerald2-400">
          <CheckCircle2 size={15} />
        </div>
        <div className="flex-1">
          <div className="h-2.5 w-2/3 rounded bg-white/8" />
          <div className="mt-1.5 h-2 w-1/3 rounded bg-white/5" />
        </div>
        <span className="text-xs text-ink-400">Day 1</span>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-ink-950/40 px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet2-500/15 text-violet2-400">
          <CalendarDays size={15} />
        </div>
        <div className="flex-1">
          <div className="h-2.5 w-3/4 rounded bg-white/8" />
          <div className="mt-1.5 h-2 w-2/5 rounded bg-white/5" />
        </div>
        <span className="text-xs text-ink-400">Day 2</span>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-flamingo-500/15 bg-flamingo-500/[0.03] px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-flamingo-500/15 text-flamingo-400">
          <Target size={15} />
        </div>
        <div className="flex-1">
          <div className="h-2.5 w-1/2 rounded bg-white/8" />
          <div className="mt-1.5 h-2 w-1/4 rounded bg-white/5" />
        </div>
        <span className="text-xs text-flamingo-400">Milestone</span>
      </div>
    </div>
  );
}

/* ===== Shared components ===== */

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: 'accent' | 'violet' | 'emerald' | 'amber';
}) {
  const colors: Record<typeof accent, string> = {
    accent: 'text-accent-300 bg-accent-400/10',
    violet: 'text-violet2-400 bg-violet2-500/10',
    emerald: 'text-emerald2-400 bg-emerald2-500/10',
    amber: 'text-amber2-400 bg-amber2-500/10',
  };
  return (
    <div className="card flex items-center gap-3 p-4 transition-all duration-300 hover:border-pink-500/20 hover:bg-white/[0.04]">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[accent]}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-400">{label}</p>
        <p className="truncate font-display text-lg font-bold text-ink-100">{value}</p>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-3 text-ink-500">{icon}</div>
      <p className="text-sm font-semibold text-ink-200">{title}</p>
      <p className="text-xs text-ink-400">{desc}</p>
    </div>
  );
}
