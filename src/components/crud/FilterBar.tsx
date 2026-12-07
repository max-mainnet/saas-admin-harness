import type { ReactNode } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';

export interface SelectFilterOption {
  label: string;
  value: string;
}

export interface SelectFilterConfig {
  id: string;
  label: string;
  value: string;
  options: SelectFilterOption[];
  onChange: (value: string) => void;
}

export interface FilterBarProps {
  search: string;
  searchPlaceholder?: string;
  onSearchChange: (value: string) => void;
  filters?: SelectFilterConfig[];
  hasActiveFilters?: boolean;
  onReset?: () => void;
  actions?: ReactNode;
}

export function FilterBar({
  search,
  searchPlaceholder,
  onSearchChange,
  filters = [],
  hasActiveFilters = false,
  onReset,
  actions,
}: FilterBarProps) {
  const { t } = useI18n();
  const placeholder = searchPlaceholder ?? t('common.search');

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
          />
        </div>

        {filters.map((filter) => (
          <select
            key={filter.id}
            aria-label={filter.label}
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-400 focus:outline-none"
          >
            <option value="">{t('common.allPrefix', { label: filter.label })}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}

        {hasActiveFilters && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t('common.reset')}
          </button>
        )}
      </div>

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
