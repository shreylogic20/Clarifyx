import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Check, X, Sparkles, Zap, Crown, ChevronDown } from 'lucide-react';
import { PRICING } from '@/data/mock';
import type { BillingPeriod, Currency, Plan } from '@/types';

const planIcons: Record<Plan, typeof Sparkles> = {
  free: Sparkles,
  plus: Zap,
  pro: Crown,
};

const planColors: Record<Plan, string> = {
  free: 'from-white/10 to-white/5 text-white/80',
  plus: 'from-indigo-500/25 to-purple-500/15 text-indigo-400',
  pro: 'from-purple-500/25 to-cyan-500/15 text-purple-400',
};

const faqs = [
  { q: 'Can I switch plans anytime?', a: 'Yes, you can upgrade or downgrade your plan at any time. Prorated adjustments will be calculated automatically.' },
  { q: 'Is there a free trial for Pro?', a: 'We offer a free trial on all plans so you can test all engines before committing.' },
  { q: 'What happens to my data if I cancel?', a: 'Your data is securely stored for 30 days after cancellation so you can re-activate anytime.' },
];

export function PricingPage() {
  const { currency, setCurrency, billing, setBilling, plan, setPlan, setShowSignUp, signedIn } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const formatPrice = (planId: Plan) => {
    const price = PRICING[planId].prices[billing][currency];
    const symbol = currency === 'INR' ? '₹' : '$';
    if (price === 0) return 'Free';
    return `${symbol}${price.toFixed(currency === 'USD' ? 2 : 0)}`;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-12 max-w-5xl mx-auto pb-12"
    >
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 mb-2 border border-indigo-500/20"
        >
          <Crown size={24} />
        </motion.div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
          Simple, transparent pricing
        </h1>
        <p className="text-white/60 max-w-xl mx-auto text-base">
          Choose the plan that fits your study workload. Switch currency and billing frequency anytime.
        </p>
      </div>

      {/* Toggles */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <div className="inline-flex rounded-full border border-white/10 bg-[#121212] p-1">
          {(['USD', 'INR'] as Currency[]).map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`rounded-full px-6 py-2 text-xs font-semibold transition ${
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
              className={`relative rounded-full px-6 py-2 text-xs font-semibold transition ${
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

      {/* Plan cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid gap-6 lg:grid-cols-3"
      >
        {(Object.keys(PRICING) as Plan[]).map((id) => {
          const p = PRICING[id];
          const Icon = planIcons[id];
          const isCurrent = plan === id;
          const isHighlighted = p.highlighted;

          return (
            <motion.div
              variants={itemVariants}
              key={id}
              className={`relative flex flex-col rounded-3xl border p-8 transition-all backdrop-blur-md ${
                isHighlighted
                  ? 'border-indigo-500/50 bg-[#141424] shadow-[0_0_35px_rgba(99,102,241,0.2)] lg:-translate-y-2'
                  : 'border-white/10 bg-[#121212] hover:border-white/20'
              }`}
            >
              {isHighlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <div className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-1 text-xs font-bold text-white shadow-lg">
                    Most Popular
                  </div>
                </div>
              )}

              <div
                className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${planColors[id]} border border-white/5`}
              >
                <Icon size={24} />
              </div>

              <h3 className="font-display text-2xl font-bold text-white">{p.name}</h3>
              <p className="mt-1 text-sm text-white/50">{p.tagline}</p>

              <div className="mt-6 mb-8">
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
                  if (!signedIn && id !== 'free') {
                    setShowSignUp(true);
                  }
                }}
                disabled={isCurrent}
                className={`w-full rounded-full py-3.5 text-sm font-bold transition-all ${
                  isHighlighted
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.4)]'
                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                } ${isCurrent ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isCurrent ? 'Current Plan' : id === 'free' ? 'Start Free' : `Upgrade to ${p.name}`}
              </button>

              <div className="mt-8 space-y-3.5 flex-1 border-t border-white/5 pt-6">
                {p.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    {f.included ? (
                      <div className="mt-0.5 rounded-full bg-indigo-500/20 p-0.5 shrink-0">
                        <Check size={13} className="text-indigo-400" />
                      </div>
                    ) : (
                      <div className="mt-0.5 rounded-full bg-white/5 p-0.5 shrink-0">
                        <X size={13} className="text-white/30" />
                      </div>
                    )}
                    <span
                      className={`text-xs ${
                        f.included ? 'text-white/80' : 'text-white/30'
                      }`}
                    >
                      {f.label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Feature Comparison & FAQs */}
      <motion.div variants={itemVariants} className="pt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Feature Comparison</h2>
          <div className="rounded-3xl border border-white/10 bg-[#121212] p-6 backdrop-blur-md">
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <span className="text-white/60">AI Summaries</span>
                <span className="font-semibold text-white">Unlimited (Pro)</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <span className="text-white/60">Flashcard & Test Decks</span>
                <span className="font-semibold text-white">Up to 100/mo (Plus)</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <span className="text-white/60">Advanced Diagnostics</span>
                <span className="font-semibold text-white">Pro Only</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/60">Priority Processing Speed</span>
                <span className="font-semibold text-white">24/7 (Pro)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Frequently Asked</h2>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-white/10 bg-[#121212] overflow-hidden backdrop-blur-md"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left transition-colors hover:bg-white/5"
                >
                  <span className="text-sm font-semibold text-white">{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-white/40 transition-transform duration-200 ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-5 pb-5 text-xs text-white/60 leading-relaxed">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
