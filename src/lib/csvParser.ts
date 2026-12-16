import Papa from 'papaparse';
import type { ColumnMapping, Side, Trade, TradeField } from '../types';
import { REQUIRED_TRADE_FIELDS } from '../types';
import { parseFlexibleDate } from './parseDate';
import { tradeDedupeId } from './hash';

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
}

export function parseCsvFile(text: string): ParsedCsv {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  const headers = result.meta.fields ?? [];
  return { headers, rows: result.data };
}

/** Stable signature for a set of CSV headers, used as a key to remember a broker's column mapping. */
export function headerSignature(headers: string[]): string {
  return headers
    .map((h) => h.trim().toLowerCase())
    .sort()
    .join('|');
}

const KEYWORDS: Record<TradeField, string[]> = {
  symbol: ['symbol', 'ticker', 'instrument', 'contract'],
  side: ['side', 'action', 'direction', 'buysell', 'type', 'positiontype'],
  entryPrice: [
    'entryprice',
    'buyprice',
    'openprice',
    'avgentryprice',
    'avgprice',
    'priceopen',
    'entry',
  ],
  exitPrice: ['exitprice', 'sellprice', 'closeprice', 'avgexitprice', 'priceclose', 'exit'],
  quantity: ['quantity', 'qty', 'shares', 'size', 'contracts', 'amount', 'volume'],
  entryTime: [
    'entrytime',
    'opentime',
    'opened',
    'buytime',
    'datetimeopened',
    'openeddate',
    'entrydate',
    'timeopened',
  ],
  exitTime: [
    'exittime',
    'closetime',
    'closed',
    'selltime',
    'datetimeclosed',
    'closeddate',
    'exitdate',
    'timeclosed',
  ],
  pnl: ['pnl', 'pl', 'profit', 'netpl', 'netprofit', 'realizedpl', 'realizedpnl', 'gainloss'],
  fees: ['commission', 'fees', 'fee', 'commissionfees'],
};

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export interface DetectionResult {
  mapping: ColumnMapping;
  /** true if every required field was matched unambiguously */
  confident: boolean;
}

export function detectColumns(headers: string[]): DetectionResult {
  const normalized = headers.map((h) => ({ raw: h, norm: normalizeHeader(h) }));
  const mapping: ColumnMapping = { pnlIsNet: true };
  const usedHeaders = new Set<string>();

  (Object.keys(KEYWORDS) as TradeField[]).forEach((field) => {
    const keywords = KEYWORDS[field];
    let best: string | null = null;

    // exact normalized match first
    for (const kw of keywords) {
      const exact = normalized.find((h) => h.norm === kw && !usedHeaders.has(h.raw));
      if (exact) {
        best = exact.raw;
        break;
      }
    }
    // then "includes" match
    if (!best) {
      for (const kw of keywords) {
        const partial = normalized.find((h) => h.norm.includes(kw) && !usedHeaders.has(h.raw));
        if (partial) {
          best = partial.raw;
          break;
        }
      }
    }

    if (best) {
      mapping[field] = best;
      usedHeaders.add(best);
    }
  });

  const confident = REQUIRED_TRADE_FIELDS.every((f) => mapping[f]);
  return { mapping, confident };
}

function parseNumeric(raw: string | undefined): number {
  if (!raw) return 0;
  let s = raw.trim();
  if (!s) return 0;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[$,\s%]/g, '');
  if (s.startsWith('+')) s = s.slice(1);
  const n = parseFloat(s);
  if (isNaN(n)) return 0;
  return negative ? -Math.abs(n) : n;
}

function parseSide(raw: string | undefined): Side {
  if (!raw) return 'long';
  const s = raw.trim().toLowerCase();
  if (['sell', 'short', 's', 'sell to open', 'sell short'].includes(s)) return 'short';
  return 'long';
}

export interface ConversionResult {
  trades: Trade[];
  skippedRows: number;
  errors: string[];
}

export function rowsToTrades(rows: Record<string, string>[], mapping: ColumnMapping): ConversionResult {
  const trades: Trade[] = [];
  const errors: string[] = [];
  let skippedRows = 0;

  rows.forEach((row, idx) => {
    const symbol = mapping.symbol ? row[mapping.symbol]?.trim() : undefined;
    const entryTimeRaw = mapping.entryTime ? row[mapping.entryTime] : undefined;
    const exitTimeRaw = mapping.exitTime ? row[mapping.exitTime] : undefined;
    const entryTime = parseFlexibleDate(entryTimeRaw);
    const exitTime = parseFlexibleDate(exitTimeRaw);
    const entryPrice = mapping.entryPrice ? parseNumeric(row[mapping.entryPrice]) : NaN;
    const exitPrice = mapping.exitPrice ? parseNumeric(row[mapping.exitPrice]) : NaN;
    const quantity = mapping.quantity ? Math.abs(parseNumeric(row[mapping.quantity])) : NaN;
    const pnlRaw = mapping.pnl ? parseNumeric(row[mapping.pnl]) : NaN;
    const fees = mapping.fees ? Math.abs(parseNumeric(row[mapping.fees])) : 0;
    const side = mapping.side ? parseSide(row[mapping.side]) : 'long';

    if (!symbol || !entryTime || !exitTime || isNaN(entryPrice) || isNaN(exitPrice) || isNaN(quantity) || isNaN(pnlRaw)) {
      skippedRows++;
      if (errors.length < 20) {
        errors.push(`Row ${idx + 2}: missing or unparseable required field(s), skipped.`);
      }
      return;
    }

    const netPnl = mapping.pnlIsNet ? pnlRaw : pnlRaw - fees;
    const grossPnl = mapping.pnlIsNet ? pnlRaw + fees : pnlRaw;

    const id = tradeDedupeId({ symbol, entryTime, exitTime, quantity, entryPrice, exitPrice });

    trades.push({
      id,
      symbol: symbol.toUpperCase(),
      side,
      entryPrice,
      exitPrice,
      quantity,
      entryTime,
      exitTime,
      fees,
      grossPnl,
      netPnl,
      tags: [],
      notes: '',
      source: 'import',
    });
  });

  return { trades, skippedRows, errors };
}
