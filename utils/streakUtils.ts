
import { Habit } from '../types';

export const getTodayStr = () => new Date().toISOString().split('T')[0];
export const getYesterdayStr = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

export function calculateStreaks(completionLogs: string[]): { current: number; longest: number } {
  if (completionLogs.length === 0) return { current: 0, longest: 0 };

  const sortedLogs = [...new Set(completionLogs)].sort((a, b) => b.localeCompare(a));
  
  let current = 0;
  let longest = 0;
  let tempStreak = 0;

  // Calculate current streak
  const today = getTodayStr();
  const yesterday = getYesterdayStr();
  
  const hasToday = sortedLogs.includes(today);
  const hasYesterday = sortedLogs.includes(yesterday);

  if (hasToday || hasYesterday) {
    let checkDate = hasToday ? new Date(today) : new Date(yesterday);
    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (sortedLogs.includes(dateStr)) {
        current++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  const chronologicalLogs = [...sortedLogs].sort((a, b) => a.localeCompare(b));
  if (chronologicalLogs.length > 0) {
    tempStreak = 1;
    longest = 1;
    for (let i = 1; i < chronologicalLogs.length; i++) {
      const prev = new Date(chronologicalLogs[i - 1]);
      const curr = new Date(chronologicalLogs[i]);
      const diffTime = Math.abs(curr.getTime() - prev.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
      longest = Math.max(longest, tempStreak);
    }
  }

  return { current, longest };
}

export function calculateGrowth(habits: Habit[], days: number): number {
  const now = new Date();
  const currentStart = new Date();
  currentStart.setDate(now.getDate() - days);
  
  const previousEnd = new Date(currentStart);
  const previousStart = new Date();
  previousStart.setDate(previousEnd.getDate() - days);

  const currentCount = habits.reduce((acc, habit) => {
    return acc + habit.completionLogs.filter(log => {
      const d = new Date(log);
      return d >= currentStart && d <= now;
    }).length;
  }, 0);

  const previousCount = habits.reduce((acc, habit) => {
    return acc + habit.completionLogs.filter(log => {
      const d = new Date(log);
      return d >= previousStart && d < currentStart;
    }).length;
  }, 0);

  if (previousCount === 0) return currentCount > 0 ? 100 : 0;
  return parseFloat((((currentCount - previousCount) / previousCount) * 100).toFixed(1));
}
