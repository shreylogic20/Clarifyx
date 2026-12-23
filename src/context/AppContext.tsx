import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  BillingPeriod,
  Currency,
  HistoryItem,
  Page,
  Plan,
  Theme,
} from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const TRIAL_LIMIT = 3;

interface AppState {
  page: Page;
  setPage: (p: Page) => void;

  theme: Theme;
  toggleTheme: () => void;

  currency: Currency;
  setCurrency: (c: Currency) => void;

  billing: BillingPeriod;
  setBilling: (b: BillingPeriod) => void;

  plan: Plan;
  setPlan: (p: Plan) => void;

  signedIn: boolean;
  signUp: (name: string, email: string) => void;
  signOut: () => void;
  userName: string;
  userEmail: string;

  trialUsed: number;
  trialRemaining: number;
  consumeTrial: () => void;
  showSignUp: boolean;
  setShowSignUp: (v: boolean) => void;

  history: HistoryItem[];
  addHistory: (item: Omit<HistoryItem, 'id' | 'date'>) => void;
  clearHistory: () => void;
}

const Ctx = createContext<AppState | null>(null);

const getPageFromPath = (): Page => {
  if (typeof window === 'undefined') return 'landing';
  const raw = window.location.pathname.replace(/^\/+/, '').split('/')[0].toLowerCase();
  if (raw === 'dashboard') return 'dashboard';
  if (raw === 'study') return 'study';
  if (raw === 'summarizer') return 'summarizer';
  if (raw === 'summarizer-mock') return 'summarizer-mock';
  if (raw === 'planner') return 'planner';
  if (raw === 'history') return 'history';
  if (raw === 'pricing') return 'pricing';
  if (raw === 'settings') return 'settings';
  return 'landing';
};
export function AppProvider({ children }: { children: ReactNode }) {
  const [page, setPageState] = useState<Page>(getPageFromPath);
  const [theme, setTheme] = useLocalStorage<Theme>('clarifyx.theme', 'dark');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [billing, setBilling] = useState<BillingPeriod>('1m');
  const [plan, setPlan] = useState<Plan>('free');
  const [signedIn, setSignedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [showSignUp, setShowSignUp] = useState(false);
  const [trialUsed, setTrialUsed] = useLocalStorage<number>('clarifyx.trialUsed', 0);
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('clarifyx.history', []);

  const setPage = useCallback((newPage: Page) => {
    setPageState(newPage);
    if (typeof window !== 'undefined') {
      const targetPath = newPage === 'landing' ? '/' : `/${newPage}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ page: newPage }, '', targetPath);
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPageState(getPageFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    root.classList.remove('light', 'light-mode');
  }, []);

  const toggleTheme = useCallback(() => {}, []);

  const consumeTrial = useCallback(() => {
    setTrialUsed((prev) => {
      const next = prev + 1;
      if (next >= TRIAL_LIMIT && !signedIn) {
        setTimeout(() => setShowSignUp(true), 350);
      }
      return next;
    });
  }, [signedIn, setTrialUsed]);

  const signUp = useCallback((name: string, email: string) => {
    setSignedIn(true);
    setUserName(name);
    setUserEmail(email);
    setShowSignUp(false);
  }, []);

  const signOut = useCallback(() => {
    setSignedIn(false);
    setUserName('');
    setUserEmail('');
    setTrialUsed(0);
    setPlan('free');
    setPage('landing');
  }, [setTrialUsed, setPage]);

  const addHistory = useCallback(
    (item: Omit<HistoryItem, 'id' | 'date'>) => {
      setHistory((h) => [
        { ...item, id: `h${Date.now()}`, date: new Date().toISOString().slice(0, 10) },
        ...h,
      ]);
    },
    [setHistory],
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const value = useMemo<AppState>(
    () => ({
      page,
      setPage,
      theme,
      toggleTheme,
      currency,
      setCurrency,
      billing,
      setBilling,
      plan,
      setPlan,
      signedIn,
      signUp,
      signOut,
      userName,
      userEmail,
      trialUsed,
      trialRemaining: Math.max(0, TRIAL_LIMIT - trialUsed),
      consumeTrial,
      showSignUp,
      setShowSignUp,
      history,
      addHistory,
      clearHistory,
    }),
    [
      page,
      theme,
      toggleTheme,
      currency,
      billing,
      plan,
      signedIn,
      signUp,
      signOut,
      userName,
      userEmail,
      trialUsed,
      consumeTrial,
      showSignUp,
      history,
      addHistory,
      clearHistory,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export { TRIAL_LIMIT };
