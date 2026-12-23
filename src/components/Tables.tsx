import {AlertTriangle, Inbox, Loader2} from 'lucide-react';

export interface TableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  onRowClick?: (row: T) => void;
}

export default function DataTable<T>({
  columns,
  data,
  rowKey,
  isLoading = false,
  error = null,
  emptyTitle = 'No matching records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  onRowClick,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#070f24]/60 py-14 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <p className="mt-3 text-sm font-medium text-slate-300">Loading security telemetry...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-950/20 py-12 text-center">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="mt-3 text-sm font-semibold text-rose-200">Unable to load records</p>
        <p className="mt-1 text-xs text-rose-300/80">{error}</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#070f24]/60 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300">
          <Inbox className="h-6 w-6" />
        </div>
        <p className="mt-3 font-display text-base font-semibold text-white">{emptyTitle}</p>
        <p className="mt-1 max-w-sm text-xs text-slate-400">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#070f24]/70">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b hairline-divider bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-400">
            {columns.map((col) => (
              <th key={col.key} className={`px-4 py-3.5 ${col.className ?? ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06]">
          {data.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`transition-colors hover:bg-blue-500/[0.07] ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3.5 align-middle text-slate-200 ${col.className ?? ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
