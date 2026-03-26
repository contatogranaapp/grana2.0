'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TransactionFilters } from '@/actions/transactions';

interface CategoryOption {
  id: string;
  name: string;
  icon: string | null;
}

interface TransactionFiltersProps {
  categories: CategoryOption[];
  filters: TransactionFilters;
  onFiltersChange: (filters: TransactionFilters) => void;
}

export function TransactionFiltersBar({
  categories,
  filters,
  onFiltersChange,
}: TransactionFiltersProps) {
  const [search, setSearch] = useState(filters.search ?? '');
  const [showCategories, setShowCategories] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onFiltersChange({ ...filters, search: value || undefined });
      }, 300);
    },
    [filters, onFiltersChange],
  );

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  const selectedCategoryIds = filters.categoryIds ?? [];

  function toggleCategory(id: string) {
    const next = selectedCategoryIds.includes(id)
      ? selectedCategoryIds.filter((c) => c !== id)
      : [...selectedCategoryIds, id];
    onFiltersChange({ ...filters, categoryIds: next.length > 0 ? next : undefined });
  }

  function clearFilters() {
    setSearch('');
    onFiltersChange({});
  }

  const hasFilters = filters.type || filters.search || filters.dateFrom || filters.dateTo || (filters.categoryIds && filters.categoryIds.length > 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Buscar transações..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] py-2.5 pl-9 pr-4 text-sm text-white placeholder-gray-500 outline-none transition focus:border-emerald-500"
          />
        </div>

        {/* Type toggle */}
        <div className="flex rounded-lg border border-[rgba(0,232,122,0.12)] overflow-hidden">
          {(['all', 'INCOME', 'EXPENSE'] as const).map((t) => {
            const label = t === 'all' ? 'Todos' : t === 'INCOME' ? 'Receitas' : 'Despesas';
            const active = t === 'all' ? !filters.type : filters.type === t;
            return (
              <button
                key={t}
                onClick={() => onFiltersChange({ ...filters, type: t === 'all' ? undefined : t })}
                className={cn(
                  'px-3 py-2 text-xs font-medium transition',
                  active
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'text-gray-400 hover:bg-white/5',
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Date range */}
        <input
          type="date"
          value={filters.dateFrom ?? ''}
          onChange={(e) => onFiltersChange({ ...filters, dateFrom: e.target.value || undefined })}
          className="rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-3 py-2 text-xs text-gray-300 outline-none transition focus:border-emerald-500 [color-scheme:dark]"
        />
        <span className="text-gray-600 text-xs">até</span>
        <input
          type="date"
          value={filters.dateTo ?? ''}
          onChange={(e) => onFiltersChange({ ...filters, dateTo: e.target.value || undefined })}
          className="rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-3 py-2 text-xs text-gray-300 outline-none transition focus:border-emerald-500 [color-scheme:dark]"
        />

        {/* Category filter toggle */}
        <button
          onClick={() => setShowCategories(!showCategories)}
          className={cn(
            'flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition',
            showCategories || selectedCategoryIds.length > 0
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
              : 'border-[rgba(0,232,122,0.12)] text-gray-400 hover:bg-white/5',
          )}
        >
          <Filter size={14} />
          Categorias
          {selectedCategoryIds.length > 0 && (
            <span className="ml-1 rounded-full bg-emerald-500/30 px-1.5 text-[10px]">
              {selectedCategoryIds.length}
            </span>
          )}
        </button>

        {/* Clear */}
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition"
          >
            <X size={14} />
            Limpar
          </button>
        )}
      </div>

      {/* Category chips */}
      {showCategories && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategoryIds.includes(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition border',
                  active
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'border-[rgba(0,232,122,0.12)] text-gray-400 hover:bg-white/5',
                )}
              >
                <span>{cat.icon ?? '📁'}</span>
                {cat.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
