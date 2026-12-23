import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const PROGRESS_MESSAGES = [
  'Analyzing document structure...',
  'Extracting core concepts...',
  'Synthesizing key takeaways & terminology...',
  'Formatting structured study notes...',
  'Finalizing response...',
];

export function LoadingSpinner({
  label = 'Processing text...',
  subLabel,
}: {
  label?: string;
  subLabel?: string;
}) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (subLabel) return;
    const interval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % PROGRESS_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [subLabel]);

  return (
    <div className="flex flex-col items-center justify-center gap-3.5 py-10">
      {/* Subtle, dark, low-opacity pulse container */}
      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md">
        <div className="absolute inset-0 rounded-2xl border border-purple-500/20 animate-pulse opacity-50" />
        <Sparkles size={18} className="text-purple-300/80" />
      </div>
      <p className="text-sm font-medium text-white/90">{label}</p>
      <p className="text-xs text-white/40 transition-opacity duration-300">
        {subLabel || PROGRESS_MESSAGES[msgIndex]}
      </p>
    </div>
  );
}


