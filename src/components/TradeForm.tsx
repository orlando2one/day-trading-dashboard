import { useState } from 'react';
import type { Side, Trade } from '../types';
import { tradeDedupeId } from '../lib/hash';

interface Props {
  trade: Trade | null; // null = creating new
  onSave: (trade: Trade) => void;
  onCancel: () => void;
  onDelete?: (id: string) => void;
}

function toLocalInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInputValue(local: string): string {
  return new Date(local).toISOString();
}

export function TradeForm({ trade, onSave, onCancel, onDelete }: Props) {
  const now = new Date().toISOString();
  const [symbol, setSymbol] = useState(trade?.symbol ?? '');
  const [side, setSide] = useState<Side>(trade?.side ?? 'long');
  const [entryPrice, setEntryPrice] = useState(trade?.entryPrice?.toString() ?? '');
  const [exitPrice, setExitPrice] = useState(trade?.exitPrice?.toString() ?? '');
  const [quantity, setQuantity] = useState(trade?.quantity?.toString() ?? '');
  const [entryTime, setEntryTime] = useState(toLocalInputValue(trade?.entryTime ?? now));
  const [exitTime, setExitTime] = useState(toLocalInputValue(trade?.exitTime ?? now));
  const [fees, setFees] = useState(trade?.fees?.toString() ?? '0');
  const [tags, setTags] = useState(trade?.tags?.join(', ') ?? '');
  const [notes, setNotes] = useState(trade?.notes ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ep = parseFloat(entryPrice);
    const xp = parseFloat(exitPrice);
    const qty = parseFloat(quantity);
    const feesNum = parseFloat(fees) || 0;
    const entryIso = fromLocalInputValue(entryTime);
    const exitIso = fromLocalInputValue(exitTime);

    if (!symbol.trim() || isNaN(ep) || isNaN(xp) || isNaN(qty) || qty <= 0) {
      setFormError('Please fill in symbol, entry/exit price, and a positive quantity.');
      return;
    }
    if (new Date(exitIso) < new Date(entryIso)) {
      setFormError('Exit time cannot be before entry time.');
      return;
    }

    const direction = side === 'long' ? 1 : -1;
    const grossPnl = direction * (xp - ep) * qty;
    const netPnl = grossPnl - feesNum;

    const id =
      trade?.id ??
      tradeDedupeId({ symbol: symbol.trim(), entryTime: entryIso, exitTime: exitIso, quantity: qty, entryPrice: ep, exitPrice: xp });

    const parsedTags = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      id,
      symbol: symbol.trim().toUpperCase(),
      side,
      entryPrice: ep,
      exitPrice: xp,
      quantity: qty,
      entryTime: entryIso,
      exitTime: exitIso,
      fees: feesNum,
      grossPnl,
      netPnl,
      tags: parsedTags,
      notes,
      source: trade?.source ?? 'manual',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{trade ? 'Edit Trade' : 'Add Trade'}</h3>

        {formError && (
          <div className="rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-2 text-sm text-red-700 dark:text-red-300">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Symbol</span>
            <input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Side</span>
            <select
              value={side}
              onChange={(e) => setSide(e.target.value as Side)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
            >
              <option value="long">Long</option>
              <option value="short">Short</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Entry Price</span>
            <input
              type="number"
              step="any"
              value={entryPrice}
              onChange={(e) => setEntryPrice(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Exit Price</span>
            <input
              type="number"
              step="any"
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Quantity</span>
            <input
              type="number"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Fees / Commission</span>
            <input
              type="number"
              step="any"
              value={fees}
              onChange={(e) => setFees(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Entry Time</span>
            <input
              type="datetime-local"
              value={entryTime}
              onChange={(e) => setEntryTime(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Exit Time</span>
            <input
              type="datetime-local"
              value={exitTime}
              onChange={(e) => setExitTime(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
              required
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600 dark:text-slate-300">Tags (comma-separated)</span>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="breakout, revenge-trade, earnings"
            className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600 dark:text-slate-300">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100"
          />
        </label>

        <div className="flex justify-between items-center pt-2">
          <div>
            {trade && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(trade.id)}
                className="text-sm text-red-600 dark:text-red-400 hover:underline"
              >
                Delete trade
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
