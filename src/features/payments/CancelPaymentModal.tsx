import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDateDDMMYYYY, formatINR } from '@/lib/format';
import { paymentService } from '@/services/paymentService';
import type { PaymentView } from '@/types';

const cancelSchema = z.object({
  cancelReason: z.string().trim().min(3, 'Please provide a reason (at least 3 characters)'),
});

type CancelValues = z.infer<typeof cancelSchema>;

interface CancelPaymentModalProps {
  payment: PaymentView | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelPaymentModal({
  payment,
  onClose,
  onCancelled,
}: CancelPaymentModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CancelValues>({
    resolver: zodResolver(cancelSchema),
    defaultValues: { cancelReason: '' },
  });

  useEffect(() => {
    if (payment) {
      reset({ cancelReason: '' });
    }
  }, [payment, reset]);

  if (!payment) return null;

  const onSubmit = async (values: CancelValues) => {
    try {
      await paymentService.cancel(payment.id, values.cancelReason);
      toast.success(`Payment for ${payment.cno} cancelled`);
      onClose();
      onCancelled();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to cancel payment');
    }
  };

  return (
    <Dialog open={Boolean(payment)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Cancel Payment — {payment.cno}</DialogTitle>
          <DialogDescription>
            Payments are never deleted. Cancelling marks this entry as void and recalculates pending
            dues for {payment.customerName}.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-[var(--radius-sm)] border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm flex justify-between">
          <span className="text-[#475569]">
            Credit on {formatDateDDMMYYYY(payment.creditDate)}
          </span>
          <span className="font-semibold text-[#0F172A] tabular-nums">
            {formatINR(payment.amount)}
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">Cancellation Reason</Label>
            <Input
              id="cancel-reason"
              placeholder="e.g. Duplicate entry or bounced cheque"
              {...register('cancelReason')}
            />
            {errors.cancelReason && (
              <p className="text-xs text-[#B91C1C]">{errors.cancelReason.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Keep Payment
            </Button>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
