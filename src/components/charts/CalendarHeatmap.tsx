import { useMemo } from 'react';
import { addDays, endOfWeek, format, parseISO, startOfWeek } from 'date-fns';
import type { Trade } from '../../types';
import { dailyPnl } from '../../lib/stats';
import { ChartCard } from './ChartCard';
import { CHART_COLORS } from './chartColors';
import { formatMoney } from '../SummaryBar';

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function cellColor(pnl: number, maxAbs: number): string {
  if (pnl === 0 || maxAbs === 0) return 'transparent';
  const intensity = Math.min(1, Math.abs(pnl) / maxAbs);
  const level = Math.max(0.22, intensity); // keep the faintest cell visible
  const [r, g, b] = hexToRgb(pnl > 0 ? CHART_COLORS.good : CHART_COLORS.critical);
  return `rgba(${r}, ${g}, ${b}, ${level})`;
}

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function CalendarHeatmap({ trades }: { trades: Trade[] }) {
  const daily = dailyPnl(trades);
  const byDate = useMemo(() => new Map(daily.map((d) => [d.date, d])), [daily]);
  const maxAbs = useMemo(() => Math.max(0, ...daily.map((d) => Math.abs(d.pnl))), [daily]);

  const { weeks, monthLabels } = useMemo(() => {
    if (daily.length === 0) return { weeks: [] as Date[][], monthLabels: [] as { label: string; weekIndex: number }[] };
    const minDate = startOfWeek(parseISO(daily[0].date));
    const maxDate = endOfWeek(parseISO(daily[daily.length - 1].date));
    const weeks: Date[][] = [];
    let cursor = minDate;
    let week: Date[] = [];
    while (cursor <= maxDate) {
      week.push(cursor);
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
      cursor = addDays(cursor, 1);
    }
    if (week.length) weeks.push(week);

    const monthLabels: { label: string; weekIndex: number }[] = [];
    let lastMonth = '';
    weeks.forEach((w, i) => {
      const label = format(w[0], 'MMM');
      if (label !== lastMonth) {
        monthLabels.push({ label, weekIndex: i });
        lastMonth = label;
      }
    });
    return { weeks, monthLabels };
  }, [daily]);

  return (
    <ChartCard title="Calendar Heatmap">
      {weeks.length === 0 ? (
        <div className="h-[160px] flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">No data yet</div>
      ) : (
        <div className="overflow-x-auto">
          <div className="inline-flex flex-col gap-1 min-w-max">
            <div className="flex gap-1 pl-6">
              {weeks.map((_, i) => {
                const m = monthLabels.find((ml) => ml.weekIndex === i);
                return (
                  <div key={i} className="w-3 text-[10px] text-slate-400 dark:text-slate-500">
                    {m?.label ?? ''}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-1">
              <div className="flex flex-col gap-1 pr-1">
                {DAY_LABELS.map((label, i) => (
                  <div key={i} className="h-3 text-[10px] leading-3 text-slate-400 dark:text-slate-500">
                    {label}
                  </div>
                ))}
              </div>
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1">
                  {week.map((day) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const d = byDate.get(dateStr);
                    const pnl = d?.pnl ?? 0;
                    return (
                      <div
                        key={dateStr}
                        className="group relative w-3 h-3 rounded-sm border border-slate-200/60 dark:border-slate-700/60"
                        style={{ backgroundColor: cellColor(pnl, maxAbs) }}
                      >
                        <div className="pointer-events-none absolute z-20 hidden group-hover:block bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 dark:bg-slate-700 text-white text-[11px] px-2 py-1 shadow-lg">
                          {format(day, 'MMM d, yyyy')}
                          {d ? ` — ${formatMoney(d.pnl)} (${d.trades} trade${d.trades === 1 ? '' : 's'})` : ' — no trades'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ChartCard>
  );
}
