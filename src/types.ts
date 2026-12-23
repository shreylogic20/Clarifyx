export type Currency = 'INR' | 'USD';
export type Theme = 'dark' | 'light';
export type Plan = 'free' | 'plus' | 'pro';

export type Page =
  | 'landing'
  | 'dashboard'
  | 'study'
  | 'summarizer'
  | 'summarizer-mock'
  | 'planner'
  | 'history'
  | 'pricing'
  | 'settings';

export type BillingPeriod = '1m' | '3m' | '6m' | '1y';

export interface HistoryItem {
  id: string;
  module: 'study' | 'summarizer' | 'planner';
  title: string;
  subtitle: string;
  date: string;
  meta?: string;
  content?: any;
}

export interface UploadedResource {
  id: string;
  name: string;
  type: 'pdf' | 'note' | 'link';
  size: string;
  status: 'ready' | 'processing';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

export interface MCQQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  topic?: string;
}

export interface WrittenQuestion {
  id: string;
  question: string;
  modelAnswer?: string;
  topic?: string;
}

export interface TestResult {
  score: number;
  total: number;
  timeTaken: string;
  perQuestion: { question: string; timeSec: number; correct: boolean; topic: string }[];
  topics: { topic: string; strength: number }[];
}

// ===== Supabase Database Types =====

export interface Profile {
  id: string; // references auth.users(id)
  email: string;
  full_name?: string | null;
  avatar_url?: string | null;
  plan_type: Plan;
  trial_actions_left: number; // default: 3
  created_at: string;
  updated_at?: string;
}

export interface SavedActivity {
  id: string;
  user_id: string;
  module_type: 'study' | 'summarizer' | 'planner';
  title: string;
  subtitle?: string | null;
  content_json: any;
  meta?: string | null;
  created_at: string;
}
