export enum SpendingCategory {
  FOOD = 'Food',
  TRANSPORTATION = 'Transportation',
  HOUSING = 'Housing',
  UTILITIES = 'Utilities',
  ENTERTAINMENT = 'Entertainment',
  HEALTHCARE = 'Healthcare',
  PERSONAL_CARE = 'Personal Care',
  SHOPPING = 'Shopping',
  SAVINGS = 'Savings & Investments',
  DEBT = 'Debt',
  INCOME = 'Income',
  OTHER = 'Other',
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: SpendingCategory;
  date: string;
  type: 'expense' | 'income';
  isRecurring?: boolean;
}

export interface Budget {
  id: string;
  category: SpendingCategory;
  amount: number;
}

export enum InsightCategory {
  POSITIVE = 'Positive',
  WARNING = 'Warning',
  INFO = 'Info',
}

export interface Insight {
  name: string;
  value: string;
  suggestion: string;
  category: InsightCategory;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text?: string;
  transaction?: Transaction;
  isError?: boolean;
}

export type Theme = 'light' | 'dark';

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}