export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: 'tatil' | 'araba' | 'ev' | 'teknoloji' | 'acil_durum' | 'altin' | 'diger';
  color: string;
}

export interface Transaction {
  id: string;
  goalId: string;
  amount: number;
  date: string;
  type: 'deposit' | 'withdraw';
}

export interface AdviceMessage {
  role: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export type ThemeColor = 'indigo' | 'blue' | 'emerald' | 'rose' | 'amber';

export interface ThemeOption {
  id: ThemeColor;
  label: string;
  hex: string;
  class: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'indigo', label: 'İndigo', hex: '#4f46e5', class: 'bg-indigo-600' },
  { id: 'blue', label: 'Mavi', hex: '#2563eb', class: 'bg-blue-600' },
  { id: 'emerald', label: 'Zümrüt', hex: '#059669', class: 'bg-emerald-600' },
  { id: 'rose', label: 'Gül', hex: '#e11d48', class: 'bg-rose-600' },
  { id: 'amber', label: 'Kehribar', hex: '#d97706', class: 'bg-amber-600' },
];

export const CATEGORY_COLORS: Record<string, string> = {
  tatil: '#3b82f6', // Blue
  araba: '#ef4444', // Red
  ev: '#10b981', // Emerald
  teknoloji: '#8b5cf6', // Violet
  acil_durum: '#f59e0b', // Amber
  altin: '#eab308', // Yellow/Gold
  diger: '#64748b', // Slate
};

export const CATEGORY_LABELS: Record<string, string> = {
  tatil: 'Tatil',
  araba: 'Araba',
  ev: 'Ev',
  teknoloji: 'Teknoloji',
  acil_durum: 'Acil Durum',
  altin: 'Altın',
  diger: 'Diğer',
};