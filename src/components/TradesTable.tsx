import { useMemo, useState } from 'react';
import { differenceInMinutes, format, parseISO } from 'date-fns';
import type { Trade } from '../types';
import { useTrades } from '../context/TradesContext';
import { TradeForm } from './TradeForm';
import { downloadCsv } from '../lib/exportCsv';
import { formatMoney } from './SummaryBar';

type SortKey = 'entryTime' | 'symbol' | 'netPnl' | 'duration';
type SortDir = 'asc' | 'desc';

export function TradesTable({ trades }: { trades: Trade[] }) {
  const { upsertTrade, deleteTrade } = useTrades();
  const [sortKey, setSortKey] = useState<SortKey>('entryTime');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [editing, setEditing] = useState<Trade | null>(null);
  const [creating, setCreating] = useState(false);

  const sorted = useMemo(() => {
    const withDuration = trades.map((t) => ({
      ...t,
      _duration: differenceInMinutes(parseISO(t.exitTime), parseISO(t.entryTime)),
    }));
    withDuration.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'entryTime') cmp = parseISO(a.entryTime).getTime() - parseISO(b.entryTime).getTime();
      else if (sortKey === 'symbol') cmp = a.symbol.localeCompare(b.symbol);
      else if (sortKey === 'netPnl') cmp = a.netPnl - b.netPnl;
      else if (sortKey === 'duration') cmp = a._duration - b._duration;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return withDuration;
  }, [trades, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const SortHeader = ({ label, sortKeyName }: { label: string; sortKeyName: SortKey }) => (
    <th
      onClick={() => toggleSort(sortKeyName)}
      className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
    >
      {label} {sortKey === sortKeyName && (sortDir === 'asc' ? '↑' : '↓')}
    </th>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Trades <span className="text-sm font-normal text-slate-500">({trades.length})</span>
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => downloadCsv(trades)}
            className="rounded-md border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Export CSV
          </button>
          <button
            onClick={() => setCreating(true)}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            + Add Trade
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 dark:bg-slate-800">
            <tr>
              <SortHeader label="Symbol" sortKeyName="symbol" />
              <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Side</th>
              <SortHeader label="Entry Time" sortKeyName="entryTime" />
              <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Exit Time</th>
              <th className="px-3 py-2 text-right font-medium text-slate-600 dark:text-slate-300">Entry</th>
              <th className="px-3 py-2 text-right font-medium text-slate-600 dark:text-slate-300">Exit</th>
              <th className="px-3 py-2 text-right font-medium text-slate-600 dark:text-slate-300">Qty</th>
              <SortHeader label="Duration" sortKeyName="duration" />
              <SortHeader label="Net P&L" sortKeyName="netPnl" />
              <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Tags</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((t) => (
              <tr
                key={t.id}
                onClick={() => setEditing(t)}
                className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer"
              >
                <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">{t.symbol}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded ${
                      t.side === 'long'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                    }`}
                  >
                    {t.side}
                  </span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {format(parseISO(t.entryTime), 'MMM d, yyyy HH:mm')}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {format(parseISO(t.exitTime), 'MMM d, yyyy HH:mm')}
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap text-slate-600 dark:text-slate-300">{t.entryPrice}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap text-slate-600 dark:text-slate-300">{t.exitPrice}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap text-slate-600 dark:text-slate-300">{t.quantity}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap text-slate-600 dark:text-slate-300">{t._duration}m</td>
                <td
                  className={`px-3 py-2 text-right font-medium whitespace-nowrap ${
                    t.netPnl > 0 ? 'text-emerald-600 dark:text-emerald-400' : t.netPnl < 0 ? 'text-red-600 dark:text-red-400' : ''
                  }`}
                >
                  {formatMoney(t.netPnl)}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="flex gap-1 flex-wrap max-w-[160px]">
                    {t.tags.map((tag) => (
                      <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-8 text-center text-slate-400 dark:text-slate-500">
                  No trades match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(editing || creating) && (
        <TradeForm
          trade={editing}
          onCancel={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSave={(t) => {
            upsertTrade(t);
            setEditing(null);
            setCreating(false);
          }}
          onDelete={
            editing
              ? (id) => {
                  deleteTrade(id);
                  setEditing(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
