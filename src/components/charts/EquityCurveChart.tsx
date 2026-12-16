import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format, parseISO } from 'date-fns';
import type { Trade } from '../../types';
import { equityCurve } from '../../lib/stats';
import { useTheme } from '../../context/ThemeContext';
import { ChartCard, tooltipContentStyle } from './ChartCard';
import { CHART_COLORS } from './chartColors';
import { formatMoney } from '../SummaryBar';

export function EquityCurveChart({ trades }: { trades: Trade[] }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const data = equityCurve(trades).map((p) => ({ ...p, label: format(parseISO(p.time), 'MMM d, HH:mm') }));
  const color = dark ? CHART_COLORS.blueDark : CHART_COLORS.blue;
  const grid = dark ? CHART_COLORS.gridDark : CHART_COLORS.grid;

  return (
    <ChartCard title="Equity Curve">
      {data.length === 0 ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.15} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={{ stroke: grid }}
              minTickGap={40}
            />
            <YAxis
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatMoney(v)}
              width={80}
            />
            <Tooltip
              contentStyle={tooltipContentStyle(dark)}
              formatter={(value: any) => [formatMoney(Number(value)), 'Cumulative P&L']}
              labelStyle={{ color: dark ? '#c3c2b7' : '#52514e' }}
            />
            <Area type="monotone" dataKey="cumPnl" stroke={color} strokeWidth={2} fill="url(#equityFill)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function EmptyState() {
  return <div className="h-[220px] flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">No data yet</div>;
}
