import type { ReactNode } from 'react';

export function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">{title}</h3>
      {children}
    </div>
  );
}

export function tooltipContentStyle(dark: boolean) {
  return {
    backgroundColor: dark ? '#1a1a19' : '#fcfcfb',
    border: `1px solid ${dark ? '#2c2c2a' : '#e1e0d9'}`,
    borderRadius: 6,
    fontSize: 12,
    color: dark ? '#ffffff' : '#0b0b0b',
  };
}
