import { loadDb } from './mockDb';
import type { DashboardData } from '@/types';

export const dashboardService = {
  async getSummary(): Promise<DashboardData> {
    const db = loadDb();
    
    const totalCarts = db.carts.length;
    const activeCarts = db.carts.filter(c => c.status === 'Active').length;
    const inactiveCarts = db.carts.filter(c => c.status === 'Inactive').length;
    const unidentifiedCarts = db.carts.filter(c => c.status === 'Unidentified').length;
    
    const activeRentals = db.customers.filter(c => c.closeDate === null);
    const totalCustomers = activeRentals.length;
    const totalRent = activeRentals.reduce((sum, c) => sum + c.rent, 0);
    
    const totalPaymentsReceived = db.payments.filter(p => !p.cancelled).reduce((sum, p) => sum + p.amount, 0);
    
    // Total pending calculation
    const totalPendingPayments = db.dues.reduce((sum, due) => {
        const paid = db.payments
            .filter(p => p.rentalId === due.rentalId && !p.cancelled)
            .reduce((s, p) => s + p.amount, 0);
        return sum + Math.max(0, due.amount - paid);
    }, 0);
    
    return {
      totalCarts,
      activeCarts,
      inactiveCarts,
      unidentifiedCarts,
      totalCustomers,
      totalRent,
      totalPaymentsReceived,
      totalPendingPayments,
      recentCustomers: [],
      recentPayments: [],
      pendingRows: []
    };
  }
};
