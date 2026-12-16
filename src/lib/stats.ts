import {
  differenceInMinutes,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { Trade } from '../types';

const isWin = (t: Trade) => t.netPnl > 0;
const isLoss = (t: Trade) => t.netPnl < 0;

function sortByExit(trades: Trade[]): Trade[] {
  return [...trades].sort((a, b) => parseISO(a.exitTime).getTime() - parseISO(b.exitTime).getTime());
}

export interface SummaryStats {
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalGrossPnl: number;
  totalNetPnl: number;
  totalFees: number;
  avgWin: number;
  avgLoss: number; // positive magnitude
  winLossRatio: number; // Infinity when no losses
  profitFactor: number; // Infinity when no losses
  largestWin: number;
  largestLoss: number; // negative (or 0)
  avgDurationMinutes: number;
  currentDrawdown: number;
  maxDrawdown: number;
  longestWinStreak: number;
  longestLossStreak: number;
}

export function computeSummaryStats(trades: Trade[]): SummaryStats {
  const sorted = sortByExit(trades);
  const wins = sorted.filter(isWin);
  const losses = sorted.filter(isLoss);

  const totalGrossPnl = sorted.reduce((s, t) => s + t.grossPnl, 0);
  const totalNetPnl = sorted.reduce((s, t) => s + t.netPnl, 0);
  const totalFees = sorted.reduce((s, t) => s + t.fees, 0);

  const grossProfit = wins.reduce((s, t) => s + t.netPnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.netPnl, 0));

  const avgWin = wins.length ? grossProfit / wins.length : 0;
  const avgLoss = losses.length ? grossLoss / losses.length : 0;

  const largestWin = wins.length ? Math.max(...wins.map((t) => t.netPnl)) : 0;
  const largestLoss = losses.length ? Math.min(...losses.map((t) => t.netPnl)) : 0;

  const durations = sorted.map((t) => differenceInMinutes(parseISO(t.exitTime), parseISO(t.entryTime)));
  const avgDurationMinutes = durations.length ? durations.reduce((s, d) => s + d, 0) / durations.length : 0;

  // Equity curve for drawdown
  let cumulative = 0;
  let peak = 0;
  let maxDrawdown = 0;
  for (const t of sorted) {
    cumulative += t.netPnl;
    peak = Math.max(peak, cumulative);
    maxDrawdown = Math.max(maxDrawdown, peak - cumulative);
  }
  const currentDrawdown = peak - cumulative;

  // Streaks
  let longestWinStreak = 0;
  let longestLossStreak = 0;
  let curWinStreak = 0;
  let curLossStreak = 0;
  for (const t of sorted) {
    if (isWin(t)) {
      curWinStreak++;
      curLossStreak = 0;
    } else if (isLoss(t)) {
      curLossStreak++;
      curWinStreak = 0;
    } else {
      curWinStreak = 0;
      curLossStreak = 0;
    }
    longestWinStreak = Math.max(longestWinStreak, curWinStreak);
    longestLossStreak = Math.max(longestLossStreak, curLossStreak);
  }

  return {
    totalTrades: sorted.length,
    wins: wins.length,
    losses: losses.length,
    winRate: sorted.length ? (wins.length / sorted.length) * 100 : 0,
    totalGrossPnl,
    totalNetPnl,
    totalFees,
    avgWin,
    avgLoss,
    winLossRatio: avgLoss > 0 ? avgWin / avgLoss : avgWin > 0 ? Infinity : 0,
    profitFactor: grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0,
    largestWin,
    largestLoss,
    avgDurationMinutes,
    currentDrawdown,
    maxDrawdown,
    longestWinStreak,
    longestLossStreak,
  };
}

export interface EquityPoint {
  time: string;
  cumPnl: number;
  tradeId: string;
}

export function equityCurve(trades: Trade[]): EquityPoint[] {
  const sorted = sortByExit(trades);
  let cumulative = 0;
  return sorted.map((t) => {
    cumulative += t.netPnl;
    return { time: t.exitTime, cumPnl: cumulative, tradeId: t.id };
  });
}

export interface DailyPnlPoint {
  date: string; // yyyy-MM-dd
  pnl: number;
  trades: number;
}

export function dailyPnl(trades: Trade[]): DailyPnlPoint[] {
  const map = new Map<string, DailyPnlPoint>();
  for (const t of trades) {
    const date = format(parseISO(t.exitTime), 'yyyy-MM-dd');
    const existing = map.get(date) ?? { date, pnl: 0, trades: 0 };
    existing.pnl += t.netPnl;
    existing.trades += 1;
    map.set(date, existing);
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export interface PeriodPnlPoint {
  period: string;
  pnl: number;
  trades: number;
}

export function weeklyPnl(trades: Trade[]): PeriodPnlPoint[] {
  const map = new Map<string, PeriodPnlPoint>();
  for (const t of trades) {
    const period = format(startOfWeek(parseISO(t.exitTime)), 'yyyy-MM-dd');
    const existing = map.get(period) ?? { period, pnl: 0, trades: 0 };
    existing.pnl += t.netPnl;
    existing.trades += 1;
    map.set(period, existing);
  }
  return [...map.values()].sort((a, b) => a.period.localeCompare(b.period));
}

export function monthlyPnl(trades: Trade[]): PeriodPnlPoint[] {
  const map = new Map<string, PeriodPnlPoint>();
  for (const t of trades) {
    const period = format(startOfMonth(parseISO(t.exitTime)), 'yyyy-MM');
    const existing = map.get(period) ?? { period, pnl: 0, trades: 0 };
    existing.pnl += t.netPnl;
    existing.trades += 1;
    map.set(period, existing);
  }
  return [...map.values()].sort((a, b) => a.period.localeCompare(b.period));
}

export interface SymbolStats {
  symbol: string;
  trades: number;
  wins: number;
  winRate: number;
  netPnl: number;
}

export function winRateBySymbol(trades: Trade[]): SymbolStats[] {
  const map = new Map<string, SymbolStats>();
  for (const t of trades) {
    const existing = map.get(t.symbol) ?? { symbol: t.symbol, trades: 0, wins: 0, winRate: 0, netPnl: 0 };
    existing.trades += 1;
    if (isWin(t)) existing.wins += 1;
    existing.netPnl += t.netPnl;
    map.set(t.symbol, existing);
  }
  return [...map.values()]
    .map((s) => ({ ...s, winRate: s.trades ? (s.wins / s.trades) * 100 : 0 }))
    .sort((a, b) => b.netPnl - a.netPnl);
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface DayOfWeekStats {
  day: string;
  dayIndex: number;
  trades: number;
  wins: number;
  winRate: number;
  netPnl: number;
}

export function winRateByDayOfWeek(trades: Trade[]): DayOfWeekStats[] {
  const buckets: DayOfWeekStats[] = DAY_NAMES.map((day, i) => ({
    day,
    dayIndex: i,
    trades: 0,
    wins: 0,
    winRate: 0,
    netPnl: 0,
  }));
  for (const t of trades) {
    const idx = parseISO(t.entryTime).getDay();
    buckets[idx].trades += 1;
    if (isWin(t)) buckets[idx].wins += 1;
    buckets[idx].netPnl += t.netPnl;
  }
  buckets.forEach((b) => (b.winRate = b.trades ? (b.wins / b.trades) * 100 : 0));
  return buckets;
}

export interface HourOfDayStats {
  hour: number;
  label: string;
  trades: number;
  wins: number;
  winRate: number;
  netPnl: number;
}

export function winRateByHourOfDay(trades: Trade[]): HourOfDayStats[] {
  const buckets: HourOfDayStats[] = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: format(new Date(2000, 0, 1, hour), 'ha'),
    trades: 0,
    wins: 0,
    winRate: 0,
    netPnl: 0,
  }));
  for (const t of trades) {
    const hour = parseISO(t.entryTime).getHours();
    buckets[hour].trades += 1;
    if (isWin(t)) buckets[hour].wins += 1;
    buckets[hour].netPnl += t.netPnl;
  }
  buckets.forEach((b) => (b.winRate = b.trades ? (b.wins / b.trades) * 100 : 0));
  return buckets.filter((b) => b.trades > 0);
}

export function tradesPerDayAvg(trades: Trade[]): number {
  const daily = dailyPnl(trades);
  if (!daily.length) return 0;
  return trades.length / daily.length;
}

export function tradesPerWeekAvg(trades: Trade[]): number {
  const weekly = weeklyPnl(trades);
  if (!weekly.length) return 0;
  return trades.length / weekly.length;
}
