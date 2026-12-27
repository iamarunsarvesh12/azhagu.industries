import type { DashboardData, PendingDueRow } from '@/types';
import { allocatePaymentsToDues, getCartOccupancy } from '@/lib/domain';
import { todayISO } from '@/lib/format';
import { loadDb, simulateLatency } from './mockDb';

export const dashboardService = {
  async getSummary(): Promise<DashboardData> {
    await simulateLatency();
    const db = loadDb();
    const today = todayISO();

    const totalCarts = db.carts.length;
    const activeCarts = db.carts.filter((c) => c.status === 'Active').length;
    const rentedCarts = db.carts.filter(
      (c) => getCartOccupancy(c.cno, db.customers) === 'Rented'
    ).length;
    const freeActiveCarts = db.carts.filter(
      (c) => c.status === 'Active' && getCartOccupancy(c.cno, db.customers) === 'Free'
    ).length;

    const openCustomersList = db.customers.filter((c) => c.closeDate === null);
    const pendingRows: PendingDueRow[] = [];

    for (const customer of openCustomersList) {
      const dues = db.dues.filter((d) => d.rentalId === customer.rentalId);
      const payments = db.payments.filter((p) => p.rentalId === customer.rentalId);
      const calc = allocatePaymentsToDues(dues, payments);

      if (calc.pendingAmount > 0) {
        const oldestUnpaid = calc.dueAllocations.find((a) => !a.isCleared);
        pendingRows.push({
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

    pendingRows.sort((a, b) => a.oldestPendingDate.localeCompare(b.oldestPendingDate));

    const totalPendingAmount = pendingRows.reduce((sum, r) => sum + r.pendingAmount, 0);
    const collectedToday = db.payments
      .filter((p) => !p.cancelled && p.creditDate === today)
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalCarts,
      activeCarts,
      rentedCarts,
      freeActiveCarts,
      openCustomers: openCustomersList.length,
      totalPendingAmount,
      pendingCustomersCount: pendingRows.length,
      collectedToday,
      pendingRows,
    };
  },
};
