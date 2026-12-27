import type { Customer, CustomerView, RentCycle, SettlementSummary } from '@/types';
import {
  allocatePaymentsToDues,
  calculateSettlement,
  isCartAssignable,
} from '@/lib/domain';
import { loadDb, saveDb, simulateLatency } from './mockDb';

function toCustomerView(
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

export interface CustomerInput {
  cno: string;
  name: string;
  phone: string;
  altPhone?: string;
  startDate: string;
  advance: number;
  rent: number;
  rentCycle: RentCycle;
  timing: string;
  place: string;
  address: string;
  photo?: string;
  idProof?: string;
}

export const customerService = {
  async list(): Promise<CustomerView[]> {
    await simulateLatency();
    const db = loadDb();
    return db.customers
      .map((c) => toCustomerView(c, db))
      .sort((a, b) => {
        if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
        return a.cno.localeCompare(b.cno);
      });
  },

  async create(input: CustomerInput): Promise<CustomerView> {
    await simulateLatency();
    const db = loadDb();
    const cart = db.carts.find((c) => c.cno === input.cno);
    if (!cart) {
      throw new Error(`Cart ${input.cno} does not exist.`);
    }
    if (!isCartAssignable(cart, db.customers)) {
      throw new Error(
        `Cart ${input.cno} is not available. Only Active and Free carts can be assigned.`
      );
    }

    const rentalId = `RNT-${Date.now().toString().slice(-6)}`;
    const newCustomer: Customer = {
      rentalId,
      cno: input.cno,
      name: input.name.trim(),
      phone: input.phone.trim(),
      altPhone: input.altPhone?.trim() || undefined,
      startDate: input.startDate,
      closeDate: null,
      advance: input.advance,
      rent: input.rent,
      rentCycle: input.rentCycle,
      timing: input.timing.trim(),
      place: input.place.trim(),
      address: input.address.trim(),
      photo: input.photo || undefined,
      idProof: input.idProof || undefined,
    };

    db.customers.push(newCustomer);

    // Create initial due for startDate so rent tracking starts immediately
    db.dues.push({
      id: `DUE-${Date.now().toString().slice(-6)}`,
      rentalId,
      pendingDate: input.startDate,
      amount: input.rent,
    });

    saveDb(db);
    return toCustomerView(newCustomer, db);
  },

  async update(
    rentalId: string,
    input: Omit<CustomerInput, 'cno'>
  ): Promise<CustomerView> {
    await simulateLatency();
    const db = loadDb();
    const idx = db.customers.findIndex((c) => c.rentalId === rentalId);
    if (idx === -1) {
      throw new Error('Customer record not found.');
    }

    db.customers[idx] = {
      ...db.customers[idx],
      name: input.name.trim(),
      phone: input.phone.trim(),
      altPhone: input.altPhone?.trim() || undefined,
      startDate: input.startDate,
      advance: input.advance,
      rent: input.rent,
      rentCycle: input.rentCycle,
      timing: input.timing.trim(),
      place: input.place.trim(),
      address: input.address.trim(),
      photo: input.photo ?? db.customers[idx].photo,
      idProof: input.idProof ?? db.customers[idx].idProof,
    };

    saveDb(db);
    return toCustomerView(db.customers[idx], db);
  },

  async closeRental(
    rentalId: string,
    closeDate: string
  ): Promise<{ customer: CustomerView; settlement: SettlementSummary }> {
    await simulateLatency();
    const db = loadDb();
    const idx = db.customers.findIndex((c) => c.rentalId === rentalId);
    if (idx === -1) {
      throw new Error('Customer record not found.');
    }
    const target = db.customers[idx];
    if (target.closeDate !== null) {
      throw new Error('This customer rental is already closed.');
    }

    const dues = db.dues.filter((d) => d.rentalId === rentalId);
    const payments = db.payments.filter((p) => p.rentalId === rentalId);
    const { pendingAmount } = allocatePaymentsToDues(dues, payments);
    const settlement = calculateSettlement(target.advance, pendingAmount);

    db.customers[idx] = {
      ...target,
      closeDate,
    };

    saveDb(db);
    return {
      customer: toCustomerView(db.customers[idx], db),
      settlement,
    };
  },
};
