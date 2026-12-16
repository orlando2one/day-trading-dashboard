import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format, parseISO } from 'date-fns';
import type { Trade } from '../../types';
import { dailyPnl } from '../../lib/stats';
import { useTheme } from '../../context/ThemeContext';
import { ChartCard, tooltipContentStyle } from './ChartCard';
import { CHART_COLORS } from './chartColors';
import { formatMoney } from '../SummaryBar';
import { EmptyState } from './EquityCurveChart';

export function DailyPnLChart({ trades }: { trades: Trade[] }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const data = dailyPnl(trades).map((d) => ({ ...d, label: format(parseISO(d.date), 'MMM d') }));
  const grid = dark ? CHART_COLORS.gridDark : CHART_COLORS.grid;

  return (
    <ChartCard title="Daily P&L">
      {data.length === 0 ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} barCategoryGap={2}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={{ stroke: grid }}
              minTickGap={30}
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
              formatter={(value: any) => [formatMoney(Number(value)), 'Net P&L']}
              labelStyle={{ color: dark ? '#c3c2b7' : '#52514e' }}
              cursor={{ fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
            />
            <Bar dataKey="pnl" radius={[3, 3, 0, 0]} maxBarSize={20}>
              {data.map((d) => (
                <Cell key={d.date} fill={d.pnl >= 0 ? CHART_COLORS.good : CHART_COLORS.critical} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
