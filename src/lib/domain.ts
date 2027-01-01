import type {
  Cart,
  Customer,
  Due,
  DueAllocation,
  OccupancyStatus,
  Payment,
  PaymentStanding,
  SettlementSummary,
} from '@/types';

/**
 * Determines whether a cart currently has an open rental period.
 */
export function getCartOccupancy(cno: string, customers: Customer[]): OccupancyStatus {
  const hasOpen = customers.some((c) => c.cno === cno && c.closeDate === null);
  return hasOpen ? 'Rented' : 'Free';
}

/**
 * A cart can only be assigned if it is Active and Free.
 */
export function isCartAssignable(cart: Cart, customers: Customer[]): boolean {
  return cart.status === 'Active' && getCartOccupancy(cart.cno, customers) === 'Free';
}

/**
 * Allocates non-cancelled payments to dues in FIFO order (oldest pendingDate first).
 * Supports part payments. All Paid/Unpaid and pending counts are derived here.
 */
export function allocatePaymentsToDues(
  dues: Due[],
  payments: Payment[]
): {
  dueAllocations: DueAllocation[];
  totalDue: number;
  totalPaid: number;
  pendingAmount: number;
  pendingCount: number;
  standing: PaymentStanding;
} {
  const sortedDues = [...dues].sort((a, b) => a.pendingDate.localeCompare(b.pendingDate));
  const validPayments = payments.filter((p) => !p.cancelled);

  const totalDue = sortedDues.reduce((sum, d) => sum + d.amount, 0);
  const totalPaid = validPayments.reduce((sum, p) => sum + p.amount, 0);

  let remainingCredit = totalPaid;

  const dueAllocations: DueAllocation[] = sortedDues.map((due) => {
    const applied = Math.min(due.amount, Math.max(0, remainingCredit));
    remainingCredit -= applied;
    const remainingAmount = Math.max(0, due.amount - applied);
    return {
      due,
      paidAmount: applied,
      remainingAmount,
      isCleared: remainingAmount === 0,
    };
  });

  const pendingAllocations = dueAllocations.filter((a) => !a.isCleared);
  const pendingAmount = pendingAllocations.reduce((sum, a) => sum + a.remainingAmount, 0);
  const pendingCount = pendingAllocations.length;
  const standing: PaymentStanding = pendingAmount === 0 ? 'Paid' : 'Unpaid';

  return {
    dueAllocations,
    totalDue,
    totalPaid,
    pendingAmount,
    pendingCount,
    standing,
  };
}

/**
 * Calculates final settlement when closing a customer rental period.
 * Settles pending dues against advance, returning either refund or balance due.
 */
export function calculateSettlement(advance: number, pendingAmount: number): SettlementSummary {
  if (advance >= pendingAmount) {
    return {
      advance,
      pendingAmount,
      refundAmount: advance - pendingAmount,
      balanceDue: 0,
    };
  }
  return {
    advance,
    pendingAmount,
    refundAmount: 0,
    balanceDue: pendingAmount - advance,
  };
}
