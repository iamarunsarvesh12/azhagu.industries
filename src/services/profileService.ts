import type { CnoProfileData, Customer, CustomerView, PaymentView } from '@/types';
import { allocatePaymentsToDues, getCartOccupancy } from '@/lib/domain';
import { loadDb, simulateLatency } from './mockDb';

function buildCustomerView(
  customer: Customer,
  db: ReturnType<typeof loadDb>
): CustomerView {
  const cart = db.carts.find((c) => c.cno === customer.cno);
  const dues = db.dues.filter((d) => d.rentalId === customer.rentalId);
  const payments = db.payments.filter((p) => p.rentalId === customer.rentalId);
  const calc = allocatePaymentsToDues(dues, payments);

  return {
    ...customer,
    cartType: cart?.ctype ?? 'Glass – Three Wheel',
    isOpen: customer.closeDate === null,
    totalDue: calc.totalDue,
    totalPaid: calc.totalPaid,
    pendingAmount: calc.pendingAmount,
    pendingCount: calc.pendingCount,
    standing: calc.standing,
    dueAllocations: calc.dueAllocations,
  };
}

export const profileService = {
  async getByCno(cno: string): Promise<CnoProfileData> {
    await simulateLatency();
    const db = loadDb();
    const normalized = decodeURIComponent(cno).trim().toUpperCase();
    const cart = db.carts.find((c) => c.cno.toUpperCase() === normalized);

    if (!cart) {
      throw new Error(`Cart ${normalized} was not found.`);
    }

    const cartCustomers = db.customers.filter((c) => c.cno === cart.cno);
    const occupancy = getCartOccupancy(cart.cno, db.customers);
    const openCustomer = cartCustomers.find((c) => c.closeDate === null) ?? null;

    const activeCustomer = openCustomer ? buildCustomerView(openCustomer, db) : null;
    const pastCustomers = cartCustomers
      .filter((c) => c.closeDate !== null)
      .map((c) => buildCustomerView(c, db))
      .sort((a, b) => (b.closeDate ?? '').localeCompare(a.closeDate ?? ''));

    const rentalIds = new Set(cartCustomers.map((c) => c.rentalId));
    const payments: PaymentView[] = db.payments
      .filter((p) => rentalIds.has(p.rentalId))
      .map((p) => {
        const cust = cartCustomers.find((c) => c.rentalId === p.rentalId);
        return {
          ...p,
          cno: cart.cno,
          customerName: cust?.name ?? 'Unknown',
          customerPhone: cust?.phone ?? '',
          isOpenRental: cust ? cust.closeDate === null : false,
        };
      })
      .sort((a, b) => b.creditDate.localeCompare(a.creditDate));

    return {
      cart: {
        ...cart,
        occupancy,
        currentCustomerName: activeCustomer?.name,
        currentCustomerPhone: activeCustomer?.phone,
        hasHistory: cartCustomers.length > 0,
      },
      activeCustomer,
      pastCustomers,
      payments,
      pendingDues: activeCustomer?.dueAllocations ?? [],
    };
  },
};
