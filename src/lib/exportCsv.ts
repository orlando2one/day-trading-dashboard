import type { Trade } from '../types';

const COLUMNS: (keyof Trade)[] = [
  'symbol',
  'side',
  'entryTime',
  'exitTime',
  'entryPrice',
  'exitPrice',
  'quantity',
  'fees',
  'grossPnl',
  'netPnl',
  'tags',
  'notes',
];

function escapeCsvValue(value: unknown): string {
  const s = Array.isArray(value) ? value.join(';') : String(value ?? '');
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function tradesToCsv(trades: Trade[]): string {
  const header = COLUMNS.join(',');
  const rows = trades.map((t) => COLUMNS.map((c) => escapeCsvValue(t[c])).join(','));
  return [header, ...rows].join('\n');
}

export function downloadCsv(trades: Trade[], filename = 'trades-export.csv'): void {
  const csv = tradesToCsv(trades);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
