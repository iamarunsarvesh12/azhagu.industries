import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '@/app/auth-context';
import { StatusBadge, type BadgeVariant } from '@/components/common/StatusBadge';
import { searchService } from '@/services/searchService';
import type { GlobalSearchResult } from '@/types';

export function GlobalSearch() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchService.search(trimmed);
        setResults(res);
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item: GlobalSearchResult) => {
    setOpen(false);
    setQuery('');
    if (isAdmin) {
      navigate(`/carts/${encodeURIComponent(item.cno)}`);
    } else {
      navigate('/customers');
    }
  };

  return (
    <div ref={wrapperRef} className="relative flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
      <input
        type="search"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
        placeholder="Search by CNO, customer name, or phone..."
        aria-label="Global search"
        className="h-9 w-full rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
      />

      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white shadow-[var(--shadow-md)]">
          {loading ? (
            <div className="px-4 py-3 text-xs text-[#64748B]">Searching...</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3 text-xs text-[#64748B]">
              No matching carts or customers for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E8F0] max-h-80 overflow-y-auto">
              {results.map((item, index) => (
                <li key={`${item.type}-${item.cno}-${index}`}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                        {item.type === 'cart' ? (
                          <ShoppingCart className="h-3.5 w-3.5" />
                        ) : (
                          <User className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#0F172A]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[#64748B]">{item.subtitle}</p>
                      </div>
                    </div>
                    <StatusBadge status={item.badge as BadgeVariant} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
