export type Side = 'long' | 'short';

export interface Trade {
  id: string;
  symbol: string;
  side: Side;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  entryTime: string; // ISO 8601
  exitTime: string; // ISO 8601
  fees: number;
  grossPnl: number;
  netPnl: number;
  tags: string[];
  notes: string;
  source: 'import' | 'manual';
}

export type TradeField =
  | 'symbol'
  | 'side'
  | 'entryPrice'
  | 'exitPrice'
  | 'quantity'
  | 'entryTime'
  | 'exitTime'
  | 'pnl'
  | 'fees';

export const REQUIRED_TRADE_FIELDS: TradeField[] = [
  'symbol',
  'entryPrice',
  'exitPrice',
  'quantity',
  'entryTime',
  'exitTime',
  'pnl',
];

export const OPTIONAL_TRADE_FIELDS: TradeField[] = ['side', 'fees'];

export const ALL_TRADE_FIELDS: TradeField[] = [...REQUIRED_TRADE_FIELDS, ...OPTIONAL_TRADE_FIELDS];

export const FIELD_LABELS: Record<TradeField, string> = {
  symbol: 'Symbol',
  side: 'Side (Buy/Sell)',
  entryPrice: 'Entry Price',
  exitPrice: 'Exit Price',
  quantity: 'Quantity',
  entryTime: 'Entry Time',
  exitTime: 'Exit Time',
  pnl: 'P&L',
  fees: 'Fees / Commission',
};

/** Maps a TradeField to the source CSV column header (or null if unmapped). */
export type ColumnMapping = Partial<Record<TradeField, string | null>> & {
  /** Whether the mapped P&L column already has fees subtracted (net) */
  pnlIsNet: boolean;
};

export interface MappingProfile {
  headerSignature: string;
  headers: string[];
  mapping: ColumnMapping;
  savedAt: string;
}

export interface DateRange {
  start: string | null; // ISO date (yyyy-MM-dd)
  end: string | null;
}

export interface TradeFilters {
  dateRange: DateRange;
  symbols: string[]; // empty = all
  result: 'all' | 'win' | 'loss';
  tags: string[]; // empty = all
}
