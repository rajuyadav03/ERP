import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, Download, ChevronUp, ChevronDown, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  searchPlaceholder?: string;
  searchKeys?: string[];
  pageSize?: number;
  onExport?: () => void;
  filters?: React.ReactNode;
  emptyMessage?: string;
}

function DataTable<T extends Record<string, any>>({
  columns, data, searchPlaceholder = 'Search...', searchKeys = [],
  pageSize: defaultPageSize = 10, onExport, filters, emptyMessage = 'No data found',
}: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const filtered = useMemo(() => {
    let result = data;
    if (search && searchKeys.length > 0) {
      const q = search.toLowerCase();
      result = result.filter(row => searchKeys.some(key => String(row[key] ?? '').toLowerCase().includes(q)));
    }
    if (sortKey) {
      result = [...result].sort((a, b) => {
        const aVal = a[sortKey] ?? '';
        const bVal = b[sortKey] ?? '';
        const cmp = typeof aVal === 'number' ? aVal - (bVal as number) : String(aVal).localeCompare(String(bVal));
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return result;
  }, [data, search, searchKeys, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  return (
    <div className="card-elevated overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 border-b border-border">
        <div className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2 flex-1 max-w-sm border border-transparent focus-within:border-primary/30 focus-within:bg-card transition-all duration-200">
          <Search size={15} className="text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="bg-transparent text-sm border-none outline-none w-full placeholder:text-muted-foreground/60"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {filters}
          {onExport && (
            <button onClick={onExport} className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors">
              <Download size={13} />
              Export
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {columns.map(col => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-widest ${col.sortable ? 'cursor-pointer select-none hover:text-foreground transition-colors' : ''} ${col.className || ''}`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      <span className="text-primary">
                        {sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-4 py-16 text-center text-muted-foreground">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                    <Search size={20} className="text-muted-foreground/40" />
                  </div>
                  <p className="text-sm">{emptyMessage}</p>
                  <p className="text-xs text-muted-foreground/60">Try adjusting your search or filters</p>
                </div>
              </td></tr>
            ) : (
              paged.map((row, i) => (
                <tr key={i} className="border-b border-border/60 last:border-0 hover:bg-muted/40 transition-colors duration-150">
                  {columns.map(col => (
                    <td key={col.key} className={`px-4 py-3 ${col.className || ''}`}>
                      {col.render ? col.render(row) : String(row[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {filtered.length > 0 && (
        <div className="p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border bg-muted/10">
          <div className="flex items-center gap-3">
            <p className="text-[11px] text-muted-foreground font-medium">
              {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
            </p>
            <select
              value={pageSize}
              onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="text-[11px] bg-muted border border-border rounded-lg px-2 py-1 text-foreground font-medium"
            >
              {[5, 10, 20, 50].map(n => <option key={n} value={n}>{n} / page</option>)}
            </select>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-0.5">
              <button onClick={() => setPage(1)} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 disabled:pointer-events-none transition-colors text-muted-foreground">
                <ChevronsLeft size={14} />
              </button>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 disabled:pointer-events-none transition-colors text-muted-foreground">
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) pageNum = i + 1;
                else if (page <= 3) pageNum = i + 1;
                else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                else pageNum = page - 2 + i;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all duration-150 ${page === pageNum ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-muted text-muted-foreground'}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 disabled:pointer-events-none transition-colors text-muted-foreground">
                <ChevronRight size={14} />
              </button>
              <button onClick={() => setPage(totalPages)} disabled={page === totalPages} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 disabled:pointer-events-none transition-colors text-muted-foreground">
                <ChevronsRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default DataTable;
