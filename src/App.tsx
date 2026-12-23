import { AuthProvider } from '@/context/AuthContext';
import { AppProvider, useApp } from '@/context/AppContext';
import { TopBar } from '@/components/TopBar';
import { SignUpModal } from '@/components/SignUpModal';
import { DashboardPage } from '@/pages/DashboardPage';
import { StudyPage } from '@/pages/StudyPage';
import { SummarizerPageMock } from '@/pages/summarizerpagemock';
import { PlannerPage } from '@/pages/PlannerPage';
import { PricingPage } from '@/pages/PricingPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { LandingPage } from '@/pages/LandingPage';

function AppShell() {
  const { page } = useApp();

  if (page === 'landing') {
    return (
      <>
        <LandingPage />
        <SignUpModal />
      </>
    );
  }
  

  if (page === 'study') {
    return (
      <>
        <div key="study" className="page-enter">
          <StudyPage />
        </div>
        <SignUpModal />
      </>
    );
  }

  if (page === 'planner') {
    return (
      <>
        <div key="planner" className="page-enter">
          <PlannerPage />
        </div>
        <SignUpModal />
      </>
    );
  }
  if (page === 'summarizer' || page === 'summarizer-mock') {
    return (
      <>
        <div key="summarizer-mock" className="page-enter">
          <SummarizerPageMock />
        </div>
        <SignUpModal />
      </>
    );
  }
  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-white selection:bg-indigo-500/30">
      <TopBar />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <div key={page} className="page-enter">
            {page === 'dashboard' && <DashboardPage />}
            {page === 'history' && <HistoryPage />}
            {page === 'pricing' && <PricingPage />}
            {page === 'settings' && <SettingsPage />}
          </div>
        </div>
      </main>
      <SignUpModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </AuthProvider>
  );
}
