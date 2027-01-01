import { formatINR } from '@/lib/format';
import { cn } from '@/lib/utils';

interface MoneyTextProps {
  amount: number;
  className?: string;
}

export function MoneyText({ amount, className }: MoneyTextProps) {
  return <span className={cn('tabular-nums', className)}>{formatINR(amount)}</span>;
}
