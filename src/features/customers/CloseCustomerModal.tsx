import { useState } from 'react';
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
import { MoneyText } from '@/components/common/MoneyText';
import { calculateSettlement } from '@/lib/domain';
import { todayISO } from '@/lib/format';
import { customerService } from '@/services/customerService';
import type { CustomerView } from '@/types';

interface CloseCustomerModalProps {
  customer: CustomerView | null;
  onClose: () => void;
  onClosed: () => void;
}

export function CloseCustomerModal({ customer, onClose, onClosed }: CloseCustomerModalProps) {
  const [closeDate, setCloseDate] = useState(todayISO());
  const [submitting, setSubmitting] = useState(false);

  if (!customer) return null;

  const settlement = calculateSettlement(customer.advance, customer.pendingAmount);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const result = await customerService.closeRental(customer.rentalId, closeDate);
      if (result.settlement.refundAmount > 0) {
        toast.success(
          `Closed ${customer.cno}. Refund ₹${result.settlement.refundAmount} to ${customer.name}.`
        );
      } else if (result.settlement.balanceDue > 0) {
        toast.success(
          `Closed ${customer.cno}. Collect balance ₹${result.settlement.balanceDue} from ${customer.name}.`
        );
      } else {
        toast.success(`Closed ${customer.cno} with zero balance.`);
      }
      onClose();
      onClosed();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to close rental');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={Boolean(customer)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Close Customer Rental — {customer.cno}</DialogTitle>
          <DialogDescription>
            Settle pending dues against advance deposit for {customer.name}. Cart{' '}
            <span className="font-semibold text-[#0F172A]">{customer.cno}</span> will become Free
            and rental history will be preserved.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2 rounded-[var(--radius-md)] border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#475569]">Advance Deposit</span>
              <MoneyText amount={settlement.advance} className="font-semibold text-[#0F172A]" />
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">
                Pending Dues ({customer.pendingCount})
              </span>
              <MoneyText
                amount={settlement.pendingAmount}
                className="font-semibold text-[#B45309]"
              />
            </div>
            <div className="border-t border-[#E2E8F0] pt-2 flex justify-between text-base font-bold">
              {settlement.refundAmount > 0 ? (
                <>
                  <span className="text-[#15803D]">Refund to Customer</span>
                  <MoneyText amount={settlement.refundAmount} className="text-[#15803D]" />
                </>
              ) : settlement.balanceDue > 0 ? (
                <>
                  <span className="text-[#B91C1C]">Balance Due from Customer</span>
                  <MoneyText amount={settlement.balanceDue} className="text-[#B91C1C]" />
                </>
              ) : (
                <>
                  <span className="text-[#0F172A]">Net Settlement</span>
                  <MoneyText amount={0} className="text-[#0F172A]" />
                </>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="close-date">Close Date</Label>
            <Input
              id="close-date"
              type="date"
              value={closeDate}
              onChange={(e) => setCloseDate(e.target.value)}
              className="tabular-nums"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirm} disabled={submitting}>
              {submitting ? 'Closing...' : 'Confirm & Close Rental'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
