import { formatDateDDMMYYYY } from '@/lib/format';
import { cn } from '@/lib/utils';

interface DateTextProps {
  date: string | null | undefined;
  className?: string;
}

export function DateText({ date, className }: DateTextProps) {
  return <span className={cn('tabular-nums', className)}>{formatDateDDMMYYYY(date)}</span>;
}
