import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { parseISO } from 'date-fns';
import type { Trade, TradeFilters } from '../types';
import { loadTrades, saveTrades } from '../lib/storage';

interface ImportSummary {
  imported: number;
  duplicates: number;
  skipped: number;
}

interface TradesContextValue {
  trades: Trade[];
  filteredTrades: Trade[];
  filters: TradeFilters;
  setFilters: (f: TradeFilters) => void;
  allSymbols: string[];
  allTags: string[];
  addTrades: (newTrades: Trade[]) => ImportSummary;
  upsertTrade: (trade: Trade) => void;
  deleteTrade: (id: string) => void;
}

const defaultFilters: TradeFilters = {
  dateRange: { start: null, end: null },
  symbols: [],
  result: 'all',
  tags: [],
};

const TradesContext = createContext<TradesContextValue | null>(null);

export function TradesProvider({ children }: { children: ReactNode }) {
  const [trades, setTrades] = useState<Trade[]>(() => loadTrades());
  const [filters, setFilters] = useState<TradeFilters>(defaultFilters);

  const persist = useCallback((next: Trade[]) => {
    setTrades(next);
    saveTrades(next);
  }, []);

  const addTrades = useCallback(
    (newTrades: Trade[]): ImportSummary => {
      let imported = 0;
      let duplicates = 0;
      const existingIds = new Set(trades.map((t) => t.id));
      const merged = [...trades];
      for (const t of newTrades) {
        if (existingIds.has(t.id)) {
          duplicates++;
          continue;
        }
        existingIds.add(t.id);
        merged.push(t);
        imported++;
      }
      persist(merged);
      return { imported, duplicates, skipped: 0 };
    },
    [trades, persist]
  );

  const upsertTrade = useCallback(
    (trade: Trade) => {
      const idx = trades.findIndex((t) => t.id === trade.id);
      if (idx === -1) {
        persist([...trades, trade]);
      } else {
        const next = [...trades];
        next[idx] = trade;
        persist(next);
      }
    },
    [trades, persist]
  );

  const deleteTrade = useCallback(
    (id: string) => {
      persist(trades.filter((t) => t.id !== id));
    },
    [trades, persist]
  );

  const allSymbols = useMemo(
    () => [...new Set(trades.map((t) => t.symbol))].sort(),
    [trades]
  );

  const allTags = useMemo(
    () => [...new Set(trades.flatMap((t) => t.tags))].sort(),
    [trades]
  );

  const filteredTrades = useMemo(() => {
    return trades.filter((t) => {
      if (filters.dateRange.start) {
        const start = parseISO(filters.dateRange.start);
        if (parseISO(t.entryTime) < start) return false;
      }
      if (filters.dateRange.end) {
        const end = new Date(filters.dateRange.end);
        end.setHours(23, 59, 59, 999);
        if (parseISO(t.entryTime) > end) return false;
      }
      if (filters.symbols.length && !filters.symbols.includes(t.symbol)) return false;
      if (filters.result === 'win' && t.netPnl <= 0) return false;
      if (filters.result === 'loss' && t.netPnl >= 0) return false;
      if (filters.tags.length && !filters.tags.some((tag) => t.tags.includes(tag))) return false;
      return true;
    });
  }, [trades, filters]);

  const value: TradesContextValue = {
    trades,
    filteredTrades,
    filters,
    setFilters,
    allSymbols,
    allTags,
    addTrades,
    upsertTrade,
    deleteTrade,
  };

  return <TradesContext.Provider value={value}>{children}</TradesContext.Provider>;
}

export function useTrades(): TradesContextValue {
  const ctx = useContext(TradesContext);
  if (!ctx) throw new Error('useTrades must be used within TradesProvider');
  return ctx;
}
