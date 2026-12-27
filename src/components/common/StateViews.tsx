import type { ReactNode } from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[#475569]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = 'Something went wrong while loading data.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-[#FECACA] bg-[#FEF2F2] px-6 py-10 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FEE2E2] text-[#B91C1C]">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-[#991B1B]">Unable to load data</h3>
      <p className="mt-1 max-w-md text-sm text-[#B91C1C]">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}

export function TableLoadingSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white">
      <div className="h-11 border-b border-[#E2E8F0] bg-[#F1F5F9] px-4 flex items-center gap-4">
        <div className="h-3 w-20 rounded bg-[#CBD5E1]/70 animate-pulse" />
        <div className="h-3 w-36 rounded bg-[#CBD5E1]/70 animate-pulse" />
        <div className="h-3 w-28 rounded bg-[#CBD5E1]/70 animate-pulse" />
        <div className="h-3 w-24 rounded bg-[#CBD5E1]/70 animate-pulse ml-auto" />
      </div>
      <div className="divide-y divide-[#E2E8F0]">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-[52px] px-4 flex items-center gap-4">
            <div className="h-4 w-20 rounded bg-[#F1F5F9] animate-pulse" />
            <div className="h-4 w-40 rounded bg-[#F1F5F9] animate-pulse" />
            <div className="h-4 w-28 rounded bg-[#F1F5F9] animate-pulse" />
            <div className="h-5 w-16 rounded-full bg-[#F1F5F9] animate-pulse ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}
