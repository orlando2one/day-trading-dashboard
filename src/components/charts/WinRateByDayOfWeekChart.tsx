import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Trade } from '../../types';
import { winRateByDayOfWeek } from '../../lib/stats';
import { useTheme } from '../../context/ThemeContext';
import { ChartCard, tooltipContentStyle } from './ChartCard';
import { CHART_COLORS } from './chartColors';
import { EmptyState } from './EquityCurveChart';

export function WinRateByDayOfWeekChart({ trades }: { trades: Trade[] }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const data = winRateByDayOfWeek(trades).filter((d, i) => i >= 1 && i <= 5 || d.trades > 0); // weekdays first, weekends only if used
  const grid = dark ? CHART_COLORS.gridDark : CHART_COLORS.grid;
  const color = dark ? CHART_COLORS.blueDark : CHART_COLORS.blue;
  const hasData = data.some((d) => d.trades > 0);

  return (
    <ChartCard title="Win Rate by Day of Week">
      {!hasData ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} tickLine={false} axisLine={{ stroke: grid }} />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}%`}
              width={40}
            />
            <Tooltip
              contentStyle={tooltipContentStyle(dark)}
              formatter={(value: any, _name: any, item: any) => [
                `${Number(value).toFixed(1)}% (${item.payload.wins}/${item.payload.trades})`,
                'Win rate',
              ]}
              cursor={{ fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
            />
            <Bar dataKey="winRate" fill={color} radius={[3, 3, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
