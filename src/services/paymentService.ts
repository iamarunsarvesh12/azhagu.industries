import type { Payment, PaymentView, PendingDueRow } from '@/types';
import { allocatePaymentsToDues } from '@/lib/domain';
import { loadDb, saveDb, simulateLatency } from './mockDb';

export const paymentService = {
  async listPayments(): Promise<PaymentView[]> {
    await simulateLatency();
    const db = loadDb();
    return db.payments
      .map((p) => {
        const customer = db.customers.find((c) => c.rentalId === p.rentalId);
        return {
          ...p,
          cno: customer?.cno ?? '—',
          customerName: customer?.name ?? 'Unknown',
          customerPhone: customer?.phone ?? '',
          isOpenRental: customer ? customer.closeDate === null : false,
        };
      })
      .sort((a, b) => b.creditDate.localeCompare(a.creditDate));
  },

  async listPendingDues(): Promise<PendingDueRow[]> {
    await simulateLatency();
    const db = loadDb();
    const rows: PendingDueRow[] = [];

    for (const customer of db.customers) {
      if (customer.closeDate !== null) continue; // Only open rentals in active Pending tab
      const dues = db.dues.filter((d) => d.rentalId === customer.rentalId);
      const payments = db.payments.filter((p) => p.rentalId === customer.rentalId);
      const calc = allocatePaymentsToDues(dues, payments);

      if (calc.pendingAmount > 0) {
        const oldestUnpaid = calc.dueAllocations.find((a) => !a.isCleared);
        rows.push({
          cno: customer.cno,
          customerName: customer.name,
          customerPhone: customer.phone,
          rentCycle: customer.rentCycle,
          rent: customer.rent,
          pendingCount: calc.pendingCount,
          pendingAmount: calc.pendingAmount,
          oldestPendingDate: oldestUnpaid?.due.pendingDate ?? customer.startDate,
          standing: calc.standing,
          isOpenRental: true,
        });
      }
    }

    return rows.sort((a, b) => a.oldestPendingDate.localeCompare(b.oldestPendingDate));
  },

  async create(input: {
    cno: string;
    creditDate: string;
    amount: number;
    recordedBy: string;
  }): Promise<Payment> {
    await simulateLatency();
    const db = loadDb();
    const openCustomer = db.customers.find(
      (c) => c.cno === input.cno && c.closeDate === null
    );
    if (!openCustomer) {
      throw new Error(`No open rental found for Cart ${input.cno}.`);
    }

    const newPayment: Payment = {
      id: `PAY-${Date.now().toString().slice(-6)}`,
      rentalId: openCustomer.rentalId,
      creditDate: input.creditDate,
      amount: input.amount,
      recordedBy: input.recordedBy,
      cancelled: false,
    };

    db.payments.push(newPayment);
    saveDb(db);
    return newPayment;
  },

  async update(
    id: string,
    input: { creditDate: string; amount: number }
  ): Promise<Payment> {
    await simulateLatency();
    const db = loadDb();
    const idx = db.payments.findIndex((p) => p.id === id);
    if (idx === -1) {
      throw new Error('Payment record not found.');
    }
    if (db.payments[idx].cancelled) {
      throw new Error('Cancelled payments cannot be edited.');
    }

    db.payments[idx] = {
      ...db.payments[idx],
      creditDate: input.creditDate,
      amount: input.amount,
    };
    saveDb(db);
    return db.payments[idx];
  },

  async cancel(id: string, cancelReason: string): Promise<Payment> {
    await simulateLatency();
    const db = loadDb();
    const idx = db.payments.findIndex((p) => p.id === id);
    if (idx === -1) {
      throw new Error('Payment record not found.');
    }
    if (db.payments[idx].cancelled) {
      throw new Error('Payment is already cancelled.');
    }

    db.payments[idx] = {
      ...db.payments[idx],
      cancelled: true,
      cancelReason: cancelReason.trim(),
    };
    saveDb(db);
    return db.payments[idx];
  },
};
