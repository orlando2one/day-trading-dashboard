import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Trade } from '../../types';
import { winRateBySymbol } from '../../lib/stats';
import { useTheme } from '../../context/ThemeContext';
import { ChartCard, tooltipContentStyle } from './ChartCard';
import { CHART_COLORS } from './chartColors';
import { EmptyState } from './EquityCurveChart';

export function WinRateBySymbolChart({ trades }: { trades: Trade[] }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const data = winRateBySymbol(trades).slice(0, 15);
  const grid = dark ? CHART_COLORS.gridDark : CHART_COLORS.grid;
  const color = dark ? CHART_COLORS.blueDark : CHART_COLORS.blue;

  return (
    <ChartCard title="Win Rate by Symbol">
      {data.length === 0 ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(180, data.length * 28)}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={grid} horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={{ stroke: grid }}
              tickFormatter={(v) => `${v}%`}
            />
            <YAxis
              type="category"
              dataKey="symbol"
              tick={{ fontSize: 12, fill: dark ? CHART_COLORS.textSecondaryDark : CHART_COLORS.textSecondary }}
              tickLine={false}
              axisLine={false}
              width={56}
            />
            <Tooltip
              contentStyle={tooltipContentStyle(dark)}
              formatter={(value: any, _name: any, item: any) => [
                `${Number(value).toFixed(1)}% (${item.payload.wins}/${item.payload.trades})`,
                'Win rate',
              ]}
              cursor={{ fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
            />
            <Bar dataKey="winRate" fill={color} radius={[0, 3, 3, 0]} maxBarSize={18} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
