
export enum Frequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
}

export interface User {
  id: string;
  email: string;
  createdAt: string; // ISO Date string
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  category: string;
  startDate: string;
  frequency: Frequency;
  completionLogs: string[]; // ISO Date strings (YYYY-MM-DD)
  currentStreak: number;
  longestStreak: number;
}

export type ViewType = 'weekly' | 'monthly' | 'yearly';

export interface GrowthMetrics {
  totalCompletions: number;
  previousTotalCompletions: number;
  growthPercentage: number;
  completionRate: number;
}

export interface Insight {
  habitId: string;
  analysis: string;
}
