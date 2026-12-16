import { ALL_TRADE_FIELDS, FIELD_LABELS, REQUIRED_TRADE_FIELDS, type ColumnMapping, type TradeField } from '../types';

interface Props {
  headers: string[];
  previewRows: Record<string, string>[];
  mapping: ColumnMapping;
  onChange: (mapping: ColumnMapping) => void;
}

export function ColumnMappingForm({ headers, previewRows, mapping, onChange }: Props) {
  const setField = (field: TradeField, value: string) => {
    onChange({ ...mapping, [field]: value === '' ? null : value });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {ALL_TRADE_FIELDS.map((field) => {
          const required = REQUIRED_TRADE_FIELDS.includes(field);
          const value = mapping[field] ?? '';
          return (
            <label key={field} className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {FIELD_LABELS[field]}
                {required && <span className="text-red-500 ml-0.5">*</span>}
              </span>
              <select
                value={value}
                onChange={(e) => setField(field, e.target.value)}
                className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">— Not in file —</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
        <input
          type="checkbox"
          checked={mapping.pnlIsNet}
          onChange={(e) => onChange({ ...mapping, pnlIsNet: e.target.checked })}
          className="rounded border-slate-300"
        />
        Imported P&L column already has fees/commission subtracted (net)
      </label>

      {previewRows.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Preview (first {previewRows.length} rows)</h4>
          <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700">
            <table className="min-w-full text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  {ALL_TRADE_FIELDS.map((field) => (
                    <th key={field} className="px-2 py-1.5 text-left font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {FIELD_LABELS[field]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i} className="border-t border-slate-200 dark:border-slate-700">
                    {ALL_TRADE_FIELDS.map((field) => {
                      const col = mapping[field];
                      return (
                        <td key={field} className="px-2 py-1.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                          {col ? row[col] ?? '' : <span className="text-slate-400">—</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
