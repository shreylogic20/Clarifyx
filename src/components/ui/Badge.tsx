import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'accent' | 'violet' | 'emerald' | 'amber' | 'rose' | 'neutral';
  className?: string;
}

const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
  accent: 'border-accent-400/30 bg-accent-400/10 text-accent-300',
  violet: 'border-violet2-500/30 bg-violet2-500/10 text-violet2-400',
  emerald: 'border-emerald2-500/30 bg-emerald2-500/10 text-emerald2-400',
  amber: 'border-amber2-500/30 bg-amber2-500/10 text-amber2-400',
  rose: 'border-rose2-500/30 bg-rose2-500/10 text-rose2-400',
  neutral: 'border-white/10 bg-white/5 text-ink-200',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
