import { computeSummaryStats } from '../lib/stats';
import type { Trade } from '../types';

function formatMoney(n: number): string {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatRatio(n: number): string {
  if (!isFinite(n)) return '∞';
  return n.toFixed(2);
}

function Metric({ label, value, positive, negative }: { label: string; value: string; positive?: boolean; negative?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-2">
      <span className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</span>
      <span
        className={`text-lg font-semibold ${
          positive ? 'text-emerald-600 dark:text-emerald-400' : negative ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function SummaryBar({ trades }: { trades: Trade[] }) {
  const stats = computeSummaryStats(trades);

  return (
    <div className="flex flex-wrap divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <Metric label="Trades" value={stats.totalTrades.toLocaleString()} />
      <Metric label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} />
      <Metric
        label="Net P&L"
        value={formatMoney(stats.totalNetPnl)}
        positive={stats.totalNetPnl > 0}
        negative={stats.totalNetPnl < 0}
      />
      <Metric
        label="Gross P&L"
        value={formatMoney(stats.totalGrossPnl)}
        positive={stats.totalGrossPnl > 0}
        negative={stats.totalGrossPnl < 0}
      />
      <Metric label="Profit Factor" value={formatRatio(stats.profitFactor)} />
      <Metric label="Avg Win" value={formatMoney(stats.avgWin)} positive />
      <Metric label="Avg Loss" value={formatMoney(-stats.avgLoss)} negative={stats.avgLoss > 0} />
      <Metric label="Win/Loss Ratio" value={formatRatio(stats.winLossRatio)} />
      <Metric label="Largest Win" value={formatMoney(stats.largestWin)} positive />
      <Metric label="Largest Loss" value={formatMoney(stats.largestLoss)} negative={stats.largestLoss < 0} />
      <Metric label="Avg Duration" value={`${stats.avgDurationMinutes.toFixed(0)}m`} />
      <Metric label="Max Drawdown" value={formatMoney(-stats.maxDrawdown)} negative={stats.maxDrawdown > 0} />
      <Metric label="Win Streak" value={`${stats.longestWinStreak}`} positive />
      <Metric label="Loss Streak" value={`${stats.longestLossStreak}`} negative={stats.longestLossStreak > 0} />
    </div>
  );
}

export { formatMoney };
