import { useRef, useState } from 'react';
import { detectColumns, headerSignature, parseCsvFile, rowsToTrades } from '../lib/csvParser';
import { loadMappingProfiles, saveMappingProfile } from '../lib/storage';
import type { ColumnMapping } from '../types';
import { REQUIRED_TRADE_FIELDS } from '../types';
import { useTrades } from '../context/TradesContext';
import { ColumnMappingForm } from './ColumnMappingForm';

interface ImportResult {
  imported: number;
  duplicates: number;
  skippedRows: number;
  errors: string[];
}

export function ImportScreen() {
  const { addTrades } = useTrades();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [needsReview, setNeedsReview] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setFileName(null);
    setHeaders([]);
    setRows([]);
    setMapping(null);
    setNeedsReview(false);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFile = async (file: File) => {
    setError(null);
    setResult(null);
    const text = await file.text();
    const { headers: parsedHeaders, rows: parsedRows } = parseCsvFile(text);

    if (!parsedHeaders.length || !parsedRows.length) {
      setError('Could not read any rows from this CSV. Check the file and try again.');
      return;
    }

    setFileName(file.name);
    setHeaders(parsedHeaders);
    setRows(parsedRows);

    const sig = headerSignature(parsedHeaders);
    const profiles = loadMappingProfiles();
    const saved = profiles[sig];

    if (saved) {
      setMapping(saved.mapping);
      setNeedsReview(false);
      runImport(saved.mapping, parsedRows, parsedHeaders, false);
    } else {
      const { mapping: detected, confident } = detectColumns(parsedHeaders);
      setMapping(detected);
      setNeedsReview(true);
      if (confident) {
        // still let the user glance at the pre-filled mapping before first-time import
      }
    }
  };

  const runImport = (
    useMapping: ColumnMapping,
    useRows: Record<string, string>[],
    useHeaders: string[],
    persistProfile: boolean
  ) => {
    const { trades, skippedRows, errors } = rowsToTrades(useRows, useMapping);
    const summary = addTrades(trades);

    if (persistProfile) {
      saveMappingProfile({
        headerSignature: headerSignature(useHeaders),
        headers: useHeaders,
        mapping: useMapping,
        savedAt: new Date().toISOString(),
      });
    }

    setResult({ imported: summary.imported, duplicates: summary.duplicates, skippedRows, errors });
    setNeedsReview(false);
  };

  const mappingComplete = mapping ? REQUIRED_TRADE_FIELDS.every((f) => mapping[f]) : false;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Import Trades</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Upload a CSV exported from TradingView's broker integration. Columns are auto-detected; if the
          format looks unfamiliar you'll be asked to map columns once, and it'll be remembered next time.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          className="block text-sm text-slate-700 dark:text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
        />
        {!fileName && (
          <button
            onClick={async () => {
              const res = await fetch(`${import.meta.env.BASE_URL}sample-trades.csv`);
              const text = await res.text();
              handleFile(new File([text], 'sample-trades.csv', { type: 'text/csv' }));
            }}
            className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 underline"
          >
            Try with sample trades
          </button>
        )}
        {fileName && (
          <button
            onClick={reset}
            className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {needsReview && mapping && (
        <div className="space-y-4 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Review column mapping</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {mappingComplete
                ? 'Columns were auto-detected — double check them below.'
                : "Some columns couldn't be confidently matched — please map them manually."}
            </p>
          </div>
          <ColumnMappingForm headers={headers} previewRows={rows.slice(0, 5)} mapping={mapping} onChange={setMapping} />
          <div className="flex gap-3">
            <button
              disabled={!mappingComplete}
              onClick={() => runImport(mapping, rows, headers, true)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Confirm & Import {rows.length} rows
            </button>
            <button onClick={reset} className="rounded-md px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
              Cancel
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-2">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">Import complete</h3>
          <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
            <li>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">{result.imported}</span> trades imported
            </li>
            <li>
              <span className="font-medium text-slate-500">{result.duplicates}</span> duplicates skipped (already in your data)
            </li>
            {result.skippedRows > 0 && (
              <li>
                <span className="font-medium text-amber-600 dark:text-amber-400">{result.skippedRows}</span> rows skipped
                (missing/unparseable required fields)
              </li>
            )}
          </ul>
          {result.errors.length > 0 && (
            <details className="text-xs text-slate-500 dark:text-slate-400">
              <summary className="cursor-pointer">Show row-level warnings</summary>
              <ul className="mt-1 space-y-0.5 list-disc list-inside">
                {result.errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </details>
          )}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => mapping && setNeedsReview(true)}
              className="text-sm text-indigo-600 dark:text-indigo-400 underline"
            >
              Edit column mapping
            </button>
            <button onClick={reset} className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline">
              Import another file
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
