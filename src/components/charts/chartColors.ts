// Validated palette (see dataviz skill) — status colors read as profit/loss state,
// blue is the single sequential hue for magnitude-over-time series.
export const CHART_COLORS = {
  good: '#0ca30c', // profit
  critical: '#d03b3b', // loss
  blue: '#2a78d6',
  blueDark: '#3987e5',
  grid: '#e1e0d9',
  gridDark: '#2c2c2a',
  axis: '#898781',
  textSecondary: '#52514e',
  textSecondaryDark: '#c3c2b7',
};

export function isDarkMode(): boolean {
  return document.documentElement.classList.contains('dark');
}
