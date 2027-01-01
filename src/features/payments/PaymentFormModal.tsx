import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/app/auth-context';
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
import { formatINR, todayISO } from '@/lib/format';
import { customerService } from '@/services/customerService';
import { paymentService } from '@/services/paymentService';
import type { CustomerView, PaymentView } from '@/types';

const paymentSchema = z.object({
  cno: z.string().min(1, 'Select a rented cart'),
  creditDate: z.string().min(1, 'Credit date is required'),
  amount: z.coerce.number().positive('Amount must be greater than ₹0'),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

interface PaymentFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingPayment: PaymentView | null;
  preselectedCno?: string | null;
  onSaved: () => void;
}

export function PaymentFormModal({
  open,
  onOpenChange,
  editingPayment,
  preselectedCno,
  onSaved,
}: PaymentFormModalProps) {
  const { user } = useAuth();
  const isEdit = Boolean(editingPayment);
  const [openCustomers, setOpenCustomers] = useState<CustomerView[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      cno: '',
      creditDate: todayISO(),
      amount: 0,
    },
  });

  const selectedCno = watch('cno');
  const selectedCustomer = openCustomers.find((c) => c.cno === selectedCno);

  useEffect(() => {
    if (!open) return;

    customerService.list().then((all: any[]) => {
      const openList = all.filter((c: any) => c.isOpen);
      setOpenCustomers(openList);

      if (editingPayment) {
        reset({
          cno: editingPayment.cno,
          creditDate: editingPayment.creditDate,
          amount: editingPayment.amount,
        });
      } else {
        const target =
          (preselectedCno && openList.find((c) => c.cno === preselectedCno)) ||
          openList[0];
        reset({
          cno: target?.cno ?? '',
          creditDate: todayISO(),
          amount: target?.pendingAmount || target?.rent || 0,
        });
      }
    });
  }, [open, editingPayment, preselectedCno, reset]);

  const onSubmit = async (values: PaymentFormValues) => {
    try {
      if (isEdit && editingPayment) {
        await paymentService.update(editingPayment.id, {
          creditDate: values.creditDate,
          amount: values.amount,
        });
        toast.success(`Payment for ${editingPayment.cno} updated`);
      } else {
        await paymentService.create({
          cno: values.cno,
          creditDate: values.creditDate,
          amount: values.amount,
          recordedBy: user?.name ?? 'Staff',
        });
        toast.success(`Recorded ${formatINR(values.amount)} for ${values.cno}`);
      }
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save payment');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Edit Payment (${editingPayment?.cno})` : 'Record Rent Payment'}
          </DialogTitle>
          <DialogDescription>
            Part payments are allowed. Payments automatically clear the oldest pending due first.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pay-cno">Cart CNO &amp; Customer</Label>
            {isEdit ? (
              <Input
                id="pay-cno"
                disabled
                value={`${editingPayment?.cno} — ${editingPayment?.customerName}`}
              />
            ) : (
              <select
                id="pay-cno"
                className="flex h-9 w-full rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                {...register('cno')}
              >
                {openCustomers.length === 0 ? (
                  <option value="">No open rentals found</option>
                ) : (
                  openCustomers.map((c) => (
                    <option key={c.cno} value={c.cno}>
                      {c.cno} — {c.name} (Pending: {formatINR(c.pendingAmount)})
                    </option>
                  ))
                )}
              </select>
            )}
            {errors.cno && <p className="text-xs text-[#B91C1C]">{errors.cno.message}</p>}
          </div>

          {!isEdit && selectedCustomer && (
            <div className="rounded-[var(--radius-sm)] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569] flex justify-between">
              <span>Current Pending ({selectedCustomer.pendingCount} dues)</span>
              <span className="font-semibold text-[#B45309] tabular-nums">
                {formatINR(selectedCustomer.pendingAmount)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="pay-date">Credit Date</Label>
              <Input
                id="pay-date"
                type="date"
                className="tabular-nums"
                {...register('creditDate')}
              />
              {errors.creditDate && (
                <p className="text-xs text-[#B91C1C]">{errors.creditDate.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pay-amount">Amount (₹)</Label>
              <Input
                id="pay-amount"
                type="number"
                min={1}
                step="1"
                className="tabular-nums"
                {...register('amount')}
              />
              {errors.amount && (
                <p className="text-xs text-[#B91C1C]">{errors.amount.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || (!isEdit && openCustomers.length === 0)}>
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Record Payment'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
