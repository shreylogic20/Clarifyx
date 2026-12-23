import { TopBar } from '@/components/TopBar';
import { ComingSoon } from '@/components/ComingSoon';

export function PlannerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-white selection:bg-indigo-500/30">
      <TopBar />
      <main className="flex-1 flex flex-col items-center justify-center">
        <ComingSoon
          title="Planning & Schedule"
          description="Our intelligent study planner and milestone tracking system is currently being built. Soon you'll be able to create dynamic study calendars, track milestones, and optimize revision pacing automatically."
          badgeText="Module in Development"
        />
      </main>
    </div>
  );
}
