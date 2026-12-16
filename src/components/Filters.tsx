import { useTrades } from '../context/TradesContext';

export function Filters() {
  const { filters, setFilters, allSymbols, allTags } = useTrades();

  const toggleSymbol = (symbol: string) => {
    const symbols = filters.symbols.includes(symbol)
      ? filters.symbols.filter((s) => s !== symbol)
      : [...filters.symbols, symbol];
    setFilters({ ...filters, symbols });
  };

  const toggleTag = (tag: string) => {
    const tags = filters.tags.includes(tag) ? filters.tags.filter((t) => t !== tag) : [...filters.tags, tag];
    setFilters({ ...filters, tags });
  };

  const hasActiveFilters =
    filters.dateRange.start || filters.dateRange.end || filters.symbols.length || filters.result !== 'all' || filters.tags.length;

  return (
    <div className="flex flex-wrap items-center gap-3 px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
      <div className="flex items-center gap-1.5 text-sm">
        <label className="text-slate-500 dark:text-slate-400">From</label>
        <input
          type="date"
          value={filters.dateRange.start ?? ''}
          onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, start: e.target.value || null } })}
          className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-slate-900 dark:text-slate-100"
        />
        <label className="text-slate-500 dark:text-slate-400">To</label>
        <input
          type="date"
          value={filters.dateRange.end ?? ''}
          onChange={(e) => setFilters({ ...filters, dateRange: { ...filters.dateRange, end: e.target.value || null } })}
          className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-slate-900 dark:text-slate-100"
        />
      </div>

      <select
        value={filters.result}
        onChange={(e) => setFilters({ ...filters, result: e.target.value as typeof filters.result })}
        className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-sm text-slate-900 dark:text-slate-100"
      >
        <option value="all">All trades</option>
        <option value="win">Wins only</option>
        <option value="loss">Losses only</option>
      </select>

      {allSymbols.length > 0 && (
        <details className="relative">
          <summary className="list-none cursor-pointer rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-sm text-slate-700 dark:text-slate-200">
            Symbols {filters.symbols.length > 0 && `(${filters.symbols.length})`}
          </summary>
          <div className="absolute z-10 mt-1 max-h-56 w-48 overflow-y-auto rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg p-2 space-y-1">
            {allSymbols.map((symbol) => (
              <label key={symbol} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={filters.symbols.includes(symbol)} onChange={() => toggleSymbol(symbol)} />
                {symbol}
              </label>
            ))}
          </div>
        </details>
      )}

      {allTags.length > 0 && (
        <details className="relative">
          <summary className="list-none cursor-pointer rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-sm text-slate-700 dark:text-slate-200">
            Tags {filters.tags.length > 0 && `(${filters.tags.length})`}
          </summary>
          <div className="absolute z-10 mt-1 max-h-56 w-48 overflow-y-auto rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg p-2 space-y-1">
            {allTags.map((tag) => (
              <label key={tag} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={filters.tags.includes(tag)} onChange={() => toggleTag(tag)} />
                {tag}
              </label>
            ))}
          </div>
        </details>
      )}

      {hasActiveFilters && (
        <button
          onClick={() => setFilters({ dateRange: { start: null, end: null }, symbols: [], result: 'all', tags: [] })}
          className="text-sm text-indigo-600 dark:text-indigo-400 underline"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
