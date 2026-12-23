import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft, Clock, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface ComingSoonProps {
  title: string;
  description?: string;
  badgeText?: string;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function ComingSoon({
  title,
  description = "We're crafting an intelligent, high-performance experience. This module is undergoing final optimizations and will be available shortly.",
  badgeText = 'Coming Soon · In Active Development',
  showBackButton = true,
  onBack,
}: ComingSoonProps) {
  const { setPage } = useApp();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      setPage('landing');
    }
  };

  return (
    <div className="relative w-full flex-1 flex items-center justify-center min-h-[calc(100vh-8rem)] px-4 py-12 overflow-hidden">
      {/* Ambient Glow Gradients */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[45vw] max-w-[500px] h-[45vw] max-h-[500px] bg-indigo-600/20 opacity-40 blur-[130px] rounded-full mix-blend-screen animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[35vw] max-w-[400px] h-[35vw] max-h-[400px] bg-purple-600/15 opacity-30 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute top-1/3 left-1/4 w-[30vw] max-w-[350px] h-[30vw] max-h-[350px] bg-cyan-500/15 opacity-25 blur-[100px] rounded-full mix-blend-screen" />
      </div>

      {/* Glassmorphic Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-8 sm:p-12 text-center shadow-[0_8px_32px_0_rgba(0,0,0,0.5)]"
      >
        {/* Top Status Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300 mb-6 shadow-inner">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-400" />
          </span>
          <span>{badgeText}</span>
        </div>

        {/* Floating Glowing Icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-indigo-500/20 via-purple-500/15 to-cyan-500/10 shadow-[0_0_30px_rgba(99,102,241,0.25)]">
          <Sparkles className="text-indigo-400 animate-pulse" size={36} />
        </div>

        {/* Title */}
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
          {title}
        </h1>

        {/* Description */}
        <p className="text-sm sm:text-base text-white/60 leading-relaxed mb-8 max-w-md mx-auto">
          {description}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {showBackButton && (
            <button
              onClick={handleBack}
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white/80 transition-all hover:bg-white/10 hover:text-white hover:border-white/20 active:scale-95"
            >
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </button>
          )}

          <button
            onClick={() => setPage('summarizer-mock')}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black transition-all hover:bg-white/90 hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.15)]"
          >
            <span>Try Summarizer</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Feature Hint Footer */}
        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-white/40">
          <Clock size={13} className="text-white/40" />
          <span>Expected release in upcoming update</span>
        </div>
      </motion.div>
    </div>
  );
}
