import { TopBar } from '@/components/TopBar';
import { ComingSoon } from '@/components/ComingSoon';

export function SummarizerPageMock() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-white selection:bg-indigo-500/30">
      <TopBar />
      <main className="flex-1 flex flex-col items-center justify-center">
        <ComingSoon
          title="Summarizer & Notes"
          description="Our AI-powered adaptive study engine and intelligent test generator is currently in active development. Prepare for interactive quizzes, automated grading, and comprehensive performance analytics."
          badgeText="Module in Development"
        />
      </main>
    </div>
  );
}