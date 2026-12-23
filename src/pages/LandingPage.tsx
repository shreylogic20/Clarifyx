import { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Menu,
  X,
  Zap,
  Brain,
  LineChart,
  FileText,
  BookOpen,
  CalendarRange,
  Target,
  CheckCircle2,
  Check,
  Crown,
  ChevronRight,
  Clock,
  Layers,
  HelpCircle,
  User,
  Settings,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { PRICING } from '@/data/mock';
import type { BillingPeriod, Currency, Plan } from '@/types';

export function LandingPage() {
  const { setPage, currency, setCurrency, billing, setBilling, setPlan } = useApp();
  const { user, signedIn, userName, userEmail, plan, signOut, openAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // 3D Perspective scroll effect for the hero mockup
  const rotateX = useTransform(scrollYProgress, [0, 0.3], [15, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.3], [0.95, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [0.5, 1]);

  const features = [
    {
      icon: <Brain className="text-indigo-400" size={24} />,
      title: 'Advanced AI Engine',
      desc: 'Our deep learning models generate highly accurate summaries and targeted test questions instantly.',
    },
    {
      icon: <Zap className="text-cyan-400" size={24} />,
      title: 'Lightning Fast',
      desc: 'Process complex PDFs and dense documents in milliseconds with our optimized infrastructure.',
    },
    {
      icon: <LineChart className="text-purple-400" size={24} />,
      title: 'Deep Analytics',
      desc: 'Track your progress over time. Identify weak spots and let the AI generate targeted study plans.',
    },
    {
      icon: <FileText className="text-emerald-400" size={24} />,
      title: 'Any Resource Format',
      desc: 'Upload PDFs, paste plain text, or simply provide a web link. Clarifyx handles it all.',
    },
  ];

  const handleGetStarted = () => {
    openAuthModal('signup');
  };

  const handleLogIn = () => {
    openAuthModal('signin');
  };

  const formatPrice = (planId: Plan) => {
    const price = PRICING[planId].prices[billing][currency];
    const symbol = currency === 'INR' ? '₹' : '$';
    if (price === 0) return 'Free';
    return `${symbol}${price.toFixed(currency === 'USD' ? 2 : 0)}`;
  };

  return (
    <div
      className="relative min-h-screen bg-[#080808] text-white selection:bg-indigo-500/30 font-sans overflow-x-hidden"
      ref={containerRef}
    >
      {/* Ambient Glow Backgrounds */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-indigo-600/15 opacity-40 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-[25%] right-[-10%] w-[45vw] h-[45vw] bg-purple-600/15 opacity-30 blur-[130px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[20%] w-[60vw] h-[60vw] bg-cyan-600/10 opacity-25 blur-[150px] rounded-full mix-blend-screen" />
      </div>

      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#080808]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 shadow-[0_0_15px_rgba(99,102,241,0.35)]">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Clarifyx
            </span>
          </div>

          {/* Desktop Nav - 3 Anchor Options: Features, Models, Pricing */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#models" className="hover:text-white transition-colors">
              Models
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
          </nav>

          {/* Desktop Right Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {signedIn ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPage('study')}
                  className="flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-300 transition-all hover:bg-indigo-500/20 hover:border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                >
                  <span>Workspace</span>
                  <ArrowRight size={13} className="text-indigo-400" />
                </button>

                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#141414] py-1.5 pl-2 pr-3.5 text-xs font-semibold text-white transition-all hover:border-white/20 hover:bg-[#1c1c1c] shadow-md"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 text-xs font-bold text-white shadow-sm">
                      {userName.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="max-w-[110px] truncate font-medium text-white/90">
                      {userName.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`text-white/40 transition-transform duration-200 ${
                        userMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {userMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className="absolute right-0 top-12 z-20 w-64 rounded-2xl border border-white/10 bg-[#121212] p-2 shadow-2xl backdrop-blur-2xl">
                        <div className="border-b border-white/5 px-3 py-2.5">
                          <div className="flex items-center justify-between">
                            <p className="truncate text-xs font-bold text-white">
                              {userName || 'ClarifyX User'}
                            </p>
                            <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-300">
                              {plan}
                            </span>
                          </div>
                          <p className="truncate text-[11px] text-white/40 mt-0.5">
                            {userEmail || user?.email}
                          </p>
                        </div>

                        <div className="py-1.5 space-y-0.5">
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              setPage('study');
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            <BookOpen size={14} className="text-indigo-400" />
                            <span>Study & Test Engine</span>
                          </button>
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              setPage('summarizer-mock');
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            <FileText size={14} className="text-purple-400" />
                            <span>Summarizer & Notes</span>
                          </button>
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              setPage('planner');
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            <CalendarRange size={14} className="text-cyan-400" />
                            <span>Planning & Schedule</span>
                          </button>
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              setPage('settings');
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            <Settings size={14} className="text-white/50" />
                            <span>Settings</span>
                          </button>
                        </div>

                        <div className="border-t border-white/5 pt-1.5">
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              signOut();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                          >
                            <LogOut size={14} />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogIn}
                  className="text-sm font-medium text-white/70 hover:text-white transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={handleGetStarted}
                  className="rounded-full bg-white px-5 py-2 text-sm font-bold text-black transition-all hover:scale-105 hover:bg-gray-200 shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-white/70 hover:text-white"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open mobile menu"
          >
            <Menu size={24} />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-[100] transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
        <div
          className={`absolute top-0 right-0 bottom-0 w-80 bg-[#0C0C0C] border-l border-white/10 p-6 shadow-2xl transition-transform duration-300 ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400">
                <Sparkles size={14} className="text-white" />
              </div>
              <span className="font-display text-base font-bold text-white">Clarifyx</span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/50 hover:text-white p-2"
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
          </div>

          {/* Mobile Drawer Content based on Auth state */}
          {signedIn ? (
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 text-sm font-bold text-white shadow-sm">
                    {userName.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-bold text-white">{userName || 'User'}</p>
                    <p className="truncate text-xs text-white/40">{userEmail || user?.email}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 text-xs">
                  <span className="text-white/50">Plan</span>
                  <span className="font-bold text-indigo-300 uppercase">{plan}</span>
                </div>
              </div>

              <nav className="flex flex-col gap-1 text-sm font-medium">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPage('study');
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-white/80 hover:bg-white/5 hover:text-white text-left"
                >
                  <BookOpen size={16} className="text-indigo-400" />
                  <span>Study & Test Engine</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPage('summarizer-mock');
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-white/80 hover:bg-white/5 hover:text-white text-left"
                >
                  <FileText size={16} className="text-purple-400" />
                  <span>Summarizer & Notes</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPage('planner');
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-white/80 hover:bg-white/5 hover:text-white text-left"
                >
                  <CalendarRange size={16} className="text-cyan-400" />
                  <span>Planning & Schedule</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPage('settings');
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-white/80 hover:bg-white/5 hover:text-white text-left"
                >
                  <Settings size={16} className="text-white/50" />
                  <span>Settings</span>
                </button>
              </nav>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 py-2.5 text-xs font-bold text-rose-400 transition-colors hover:bg-rose-500/20 mt-2"
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <nav className="flex flex-col gap-4 text-base font-medium">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white/80 hover:text-white py-1"
              >
                Features
              </a>
              <a
                href="#models"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white/80 hover:text-white py-1"
              >
                Models
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white/80 hover:text-white py-1"
              >
                Pricing
              </a>

              <hr className="border-white/10 my-1" />
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogIn();
                }}
                className="text-left text-white/80 hover:text-white py-1"
              >
                Log in
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleGetStarted();
                }}
                className="rounded-full bg-white px-4 py-3 text-center text-sm font-bold text-black w-full shadow-lg"
              >
                Get Started
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-28 px-6 text-center z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-4xl"
        >
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 backdrop-blur-md">
            <Sparkles size={14} className="text-indigo-400" />
            <span>Powered by Pink Flamingo 🦩</span>
          </div>

          <h1 className="mb-6 font-display text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
            Transform Complexity into <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">
              Actionable Mastery.
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg md:text-xl text-white/60 font-medium leading-relaxed">
            Clarifyx turns your lecture notes, dense PDFs, and learning goals into AI-driven test quizzes,
            deep summaries, and adaptive revision schedules.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                if (signedIn) {
                  setPage('study');
                } else {
                  handleGetStarted();
                }
              }}
              className="group relative flex h-14 min-w-[200px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-8 text-base font-bold text-black transition-all hover:scale-105 hover:bg-gray-100 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              {signedIn ? 'Open Workspace' : 'Start Free Trial'}
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
            <a
              href="#models"
              className="flex h-14 min-w-[180px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-8 text-base font-semibold text-white transition-all hover:bg-white/10 hover:border-white/25"
            >
              Explore Models
            </a>
          </div>
        </motion.div>
      </section>

      {/* 3D Scrolling Mockup */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 pb-28">
        <div style={{ perspective: 1200 }}>
          <motion.div
            style={{
              rotateX,
              scale,
              opacity,
              boxShadow: '0 25px 50px -12px rgba(99, 102, 241, 0.25)',
            }}
            className="rounded-2xl md:rounded-3xl border border-white/10 bg-[#101010]/90 backdrop-blur-xl overflow-hidden aspect-video"
          >
            {/* Mockup Top Bar */}
            <div className="flex h-12 items-center justify-between border-b border-white/10 bg-white/5 px-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
              </div>
              <div className="text-[11px] font-mono text-white/40">clarifyx.app/study</div>
              <div className="w-10" />
            </div>
            {/* Mockup Body Content */}
            <div className="flex h-[calc(100%-3rem)] flex-col p-6 lg:flex-row gap-6">
              <div className="flex-1 rounded-2xl border border-white/5 bg-white/[0.02] p-6 shadow-inner flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400">
                    <Sparkles size={12} /> AI Test Engine
                  </div>
                  <div className="h-5 w-3/4 rounded-md bg-white/10" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-full rounded-md bg-white/5" />
                    <div className="h-3.5 w-5/6 rounded-md bg-white/5" />
                    <div className="h-3.5 w-4/6 rounded-md bg-white/5" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-4">
                  <div className="h-9 rounded-xl border border-white/10 bg-white/5" />
                  <div className="h-9 rounded-xl border border-indigo-500/30 bg-indigo-500/10" />
                </div>
              </div>
              <div className="w-full lg:w-1/3 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6 shadow-inner flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Brain size={16} className="text-purple-400" />
                    <span className="text-xs font-bold text-white/80">AI Tutor Chat</span>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-xs text-white/60">
                    Key concept breakdown ready for review.
                  </div>
                </div>
                <div className="h-8 rounded-lg bg-white/10" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Grid Section (#features) */}
      <section id="features" className="relative z-10 py-24 bg-[#060606] border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            className="mb-16 text-center"
          >
            <h2 className="mb-4 font-display text-3xl md:text-5xl font-bold">
              Built for speed and precision
            </h2>
            <p className="mx-auto max-w-2xl text-white/50 text-lg">
              Everything you need to digest dense material and test your knowledge in one unified platform.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#121212]/80 p-8 backdrop-blur-md transition-all hover:border-indigo-500/50 hover:bg-[#14141d]"
              >
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 border border-white/10 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/30 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="mb-3 text-xl font-bold text-white">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed font-medium">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Models & Engines Section (#models) */}
      <section id="models" className="relative z-10 py-28 bg-[#080808] border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            className="mb-16 text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-semibold text-purple-300">
              <Sparkles size={13} /> Dedicated AI Workspaces
            </div>
            <h2 className="mb-4 font-display text-3xl md:text-5xl font-bold">
              Explore Our Core Tools
            </h2>
            <p className="mx-auto max-w-2xl text-white/50 text-lg">
              Launch directly into standalone AI modules built specifically for test generation, document summarization, and study schedule planning.
            </p>
          </motion.div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Model Card 1: Study & Test Engine */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: 0.05 }}
              onClick={() => setPage('study')}
              className="group cursor-pointer rounded-3xl border border-white/10 bg-[#121212] p-8 transition-all duration-300 hover:border-indigo-500/50 hover:bg-[#141420] hover:-translate-y-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-105 transition-transform">
                    <BookOpen size={28} />
                  </div>
                  <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                    Interactive Quiz
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-white group-hover:text-indigo-300 transition-colors">
                  Study & Test Engine
                </h3>
                <p className="mt-3 text-sm text-white/60 leading-relaxed">
                  Upload study materials, notes, or PDFs to auto-generate MCQ and written tests with real-time AI tutoring and diagnostic feedback.
                </p>

                {/* Preview Box */}
                <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between text-white/40 font-mono text-[10px]">
                    <span>QUESTION PREVIEW</span>
                    <span>AUTO-GRADED</span>
                  </div>
                  <p className="font-medium text-white/80">"Explain the primary mechanism behind cellular respiration ATP synthesis..."</p>
                  <div className="flex gap-2 pt-1">
                    <span className="rounded-md bg-indigo-500/20 text-indigo-300 px-2 py-0.5 text-[10px] font-semibold">Online MCQ</span>
                    <span className="rounded-md bg-purple-500/20 text-purple-300 px-2 py-0.5 text-[10px] font-semibold">AI Tutor</span>
                  </div>
                </div>

                <ul className="mt-6 space-y-2.5 text-xs text-white/70">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-indigo-400 shrink-0" />
                    Auto-graded MCQ & written tests
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-indigo-400 shrink-0" />
                    Interactive AI tutor sidebar for doubt clearance
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-indigo-400 shrink-0" />
                    Comprehensive weak-spot analytics
                  </li>
                </ul>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPage('study');
                }}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-white/5 py-3 text-sm font-bold text-white transition-all group-hover:bg-indigo-600 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.5)] border border-white/10 group-hover:border-transparent"
              >
                Launch Study Engine
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>

            {/* Model Card 2: Summarizer & Notes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: 0.15 }}
              onClick={() => setPage('summarizer-mock')}
              className="group cursor-pointer rounded-3xl border border-white/10 bg-[#121212] p-8 transition-all duration-300 hover:border-purple-500/50 hover:bg-[#18121f] hover:-translate-y-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 group-hover:scale-105 transition-transform">
                    <FileText size={28} />
                  </div>
                  <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-300">
                    Doc Intelligence
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-white group-hover:text-purple-300 transition-colors">
                  Summarizer & Notes
                </h3>
                <p className="mt-3 text-sm text-white/60 leading-relaxed">
                  Condense dense research papers, textbook chapters, and meeting notes into bullet briefs, 1-page executive overviews, or detailed study notes.
                </p>

                {/* Preview Box */}
                <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between text-white/40 font-mono text-[10px]">
                    <span>OUTPUT FORMAT</span>
                    <span>1-CLICK EXPORT</span>
                  </div>
                  <p className="font-medium text-white/80">"• Core thesis: Distributed architectures achieve linear scaling..."</p>
                  <div className="flex gap-2 pt-1">
                    <span className="rounded-md bg-purple-500/20 text-purple-300 px-2 py-0.5 text-[10px] font-semibold">Executive Bullets</span>
                    <span className="rounded-md bg-cyan-500/20 text-cyan-300 px-2 py-0.5 text-[10px] font-semibold">Deep Notes</span>
                  </div>
                </div>

                <ul className="mt-6 space-y-2.5 text-xs text-white/70">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-purple-400 shrink-0" />
                    Multi-tier length presets (bullets, 1-page, detailed)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-purple-400 shrink-0" />
                    Depth levels: Beginner, Standard, Deep Technical
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-purple-400 shrink-0" />
                    Smart follow-up action items & export
                  </li>
                </ul>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPage('summarizer-mock');
                }}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-white/5 py-3 text-sm font-bold text-white transition-all group-hover:bg-purple-600 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.5)] border border-white/10 group-hover:border-transparent"
              >
                Launch Summarizer
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>

            {/* Model Card 3: Planning & Schedule */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: 0.25 }}
              onClick={() => setPage('planner')}
              className="group cursor-pointer rounded-3xl border border-white/10 bg-[#121212] p-8 transition-all duration-300 hover:border-cyan-500/50 hover:bg-[#101820] hover:-translate-y-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 group-hover:scale-105 transition-transform">
                    <CalendarRange size={28} />
                  </div>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Adaptive Roadmap
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Planning & Schedule
                </h3>
                <p className="mt-3 text-sm text-white/60 leading-relaxed">
                  Set target milestones, exam dates, and daily available study hours. AI builds a paced day-by-day roadmap and milestone tracker.
                </p>

                {/* Preview Box */}
                <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between text-white/40 font-mono text-[10px]">
                    <span>SCHEDULE VIEW</span>
                    <span>KANBAN & TIMELINE</span>
                  </div>
                  <p className="font-medium text-white/80">"Day 4: Module 2 Review + 45-min practice test session"</p>
                  <div className="flex gap-2 pt-1">
                    <span className="rounded-md bg-cyan-500/20 text-cyan-300 px-2 py-0.5 text-[10px] font-semibold">Daily Blocks</span>
                    <span className="rounded-md bg-emerald-500/20 text-emerald-300 px-2 py-0.5 text-[10px] font-semibold">Milestones</span>
                  </div>
                </div>

                <ul className="mt-6 space-y-2.5 text-xs text-white/70">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-cyan-400 shrink-0" />
                    Intelligent time allocation & revision intervals
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-cyan-400 shrink-0" />
                    Interactive Kanban & timeline milestone checklists
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-cyan-400 shrink-0" />
                    Persistent plan saving & execution tracking
                  </li>
                </ul>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPage('planner');
                }}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-white/5 py-3 text-sm font-bold text-white transition-all group-hover:bg-cyan-600 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] border border-white/10 group-hover:border-transparent"
              >
                Launch Planner
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pricing Section (#pricing) */}
      <section id="pricing" className="relative z-10 py-28 bg-[#060606] border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            className="mb-14 text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
              <Crown size={13} /> Transparent Pricing
            </div>
            <h2 className="mb-4 font-display text-3xl md:text-5xl font-bold">
              Simple plans for every study workflow
            </h2>
            <p className="mx-auto max-w-2xl text-white/50 text-lg">
              Unlock unlimited summaries, deep question generation, and full AI planning features.
            </p>

            {/* Currency & Frequency Toggles */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="inline-flex rounded-full border border-white/10 bg-[#121212] p-1">
                {(['USD', 'INR'] as Currency[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={`rounded-full px-5 py-1.5 text-xs font-semibold transition ${
                      currency === c
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {c === 'USD' ? '$ USD' : '₹ INR'}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-full border border-white/10 bg-[#121212] p-1 relative">
                {(['1m', '1y'] as BillingPeriod[]).map((b) => (
                  <button
                    key={b}
                    onClick={() => setBilling(b)}
                    className={`relative rounded-full px-5 py-1.5 text-xs font-semibold transition ${
                      billing === b
                        ? 'bg-white/15 text-white shadow-sm'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {b === '1m' ? 'Monthly' : 'Yearly (Save 20%)'}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Plan Cards Grid */}
          <div className="grid gap-6 lg:grid-cols-3 max-w-6xl mx-auto">
            {(Object.keys(PRICING) as Plan[]).map((id, index) => {
              const p = PRICING[id];
              const isPlus = id === 'plus';
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className={`relative flex flex-col rounded-3xl border p-8 backdrop-blur-md transition-all ${
                    isPlus
                      ? 'border-indigo-500/50 bg-[#141424] shadow-[0_0_35px_rgba(99,102,241,0.2)] lg:-translate-y-2'
                      : 'border-white/10 bg-[#121212] hover:border-white/20'
                  }`}
                >
                  {isPlus && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <div className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-1 text-xs font-bold text-white shadow-lg">
                        Most Popular
                      </div>
                    </div>
                  )}

                  <h3 className="font-display text-2xl font-bold text-white">{p.name}</h3>
                  <p className="mt-1 text-sm text-white/50">{p.tagline}</p>

                  <div className="my-6">
                    <div className="flex items-baseline gap-1">
                      <span className="font-display text-4xl sm:text-5xl font-bold text-white">
                        {formatPrice(id)}
                      </span>
                      {PRICING[id].prices[billing][currency] !== 0 && (
                        <span className="text-white/40 text-sm">/mo</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setPlan(id);
                      if (id === 'free') {
                        handleGetStarted();
                      } else {
                        setPage('pricing');
                      }
                    }}
                    className={`w-full rounded-full py-3 text-sm font-bold transition-all ${
                      isPlus
                        ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.4)]'
                        : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                    }`}
                  >
                    {id === 'free' ? 'Start Free' : `Get ${p.name}`}
                  </button>

                  <div className="mt-8 space-y-3 flex-1 border-t border-white/5 pt-6">
                    {p.features.slice(0, 5).map((f, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="mt-0.5 rounded-full bg-indigo-500/20 p-0.5 shrink-0">
                          <Check size={12} className="text-indigo-400" />
                        </div>
                        <span className={`text-xs ${f.included ? 'text-white/80' : 'text-white/30'}`}>
                          {f.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="relative z-10 py-24 text-center border-t border-white/5 bg-[#080808]">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="mb-4 font-display text-4xl md:text-5xl font-bold text-white">
            Ready to study smarter?
          </h2>
          <p className="mb-8 text-base md:text-lg text-white/50">
            Join thousands of students and professionals accelerating their comprehension every week.
          </p>
          <button
            onClick={() => {
              if (signedIn) {
                setPage('study');
              } else {
                handleGetStarted();
              }
            }}
            className="rounded-full bg-white px-9 py-3.5 text-base font-bold text-black transition-transform hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.15)]"
          >
            {signedIn ? 'Open Study Workspace' : 'Create Free Account'}
          </button>
        </div>

        {/* Copyright & Links */}
        <div className="mt-20 border-t border-white/5 pt-8 text-xs text-white/40 flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto px-6 gap-4">
          <div>© {new Date().getFullYear()} Clarifyx. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#models" className="hover:text-white">Models</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
          </div>
        </div>
      </section>
    </div>
  );
}
