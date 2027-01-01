import type { Cart, CartStatus, CartType, CartView } from '@/types';
import { getCartOccupancy } from '@/lib/domain';
import { loadDb, saveDb, simulateLatency } from './mockDb';

function toCartView(cart: Cart, customers: ReturnType<typeof loadDb>['customers']): CartView {
  const occupancy = getCartOccupancy(cart.cno, customers);
  const openCustomer = customers.find((c) => c.cno === cart.cno && c.closeDate === null);
  const hasHistory = customers.some((c) => c.cno === cart.cno);
  return {
    ...cart,
    occupancy,
    currentCustomerName: openCustomer?.name,
    currentCustomerPhone: openCustomer?.phone,
    hasHistory,
  };
}

export const cartService = {
  async list(): Promise<CartView[]> {
    await simulateLatency();
    const db = loadDb();
    return db.carts
      .map((cart) => toCartView(cart, db.customers))
      .sort((a, b) => a.cno.localeCompare(b.cno));
  },

  async listAssignable(): Promise<CartView[]> {
    await simulateLatency(80);
    const db = loadDb();
    return db.carts
      .map((cart) => toCartView(cart, db.customers))
      .filter((c) => c.status === 'Active' && c.occupancy === 'Free')
      .sort((a, b) => a.cno.localeCompare(b.cno));
  },

  async create(input: { cno: string; ctype: CartType; status: CartStatus }): Promise<CartView> {
    await simulateLatency();
    const db = loadDb();
    const normalizedCno = input.cno.trim().toUpperCase();

    if (db.carts.some((c) => c.cno.toUpperCase() === normalizedCno)) {
      throw new Error(`Cart ${normalizedCno} already exists.`);
    }

    const newCart: Cart = {
      cno: normalizedCno,
      ctype: input.ctype,
      status: input.status,
    };
    db.carts.push(newCart);
    saveDb(db);
    return toCartView(newCart, db.customers);
  },

  async update(
    cno: string,
    input: { ctype: CartType; status: CartStatus }
  ): Promise<CartView> {
    await simulateLatency();
    const db = loadDb();
    const idx = db.carts.findIndex((c) => c.cno === cno);
    if (idx === -1) {
      throw new Error(`Cart ${cno} not found.`);
    }

    const isRented = getCartOccupancy(cno, db.customers) === 'Rented';
    if (isRented && input.status !== 'Active') {
      throw new Error(
        `Cart ${cno} is currently rented. Close the active customer before changing status to ${input.status}.`
      );
    }

    db.carts[idx] = {
      ...db.carts[idx],
      ctype: input.ctype,
      status: input.status,
    };
    saveDb(db);
    return toCartView(db.carts[idx], db.customers);
  },

  async remove(cno: string): Promise<void> {
    await simulateLatency();
    const db = loadDb();
    const hasHistory = db.customers.some((c) => c.cno === cno);
    const hasPayment = db.payments.some(p => {
        const rental = db.customers.find(c => c.rentalId === p.rentalId);
        return rental?.cno === cno;
    });

    if (hasHistory || hasPayment) {
        throw new Error(
            `Cart ${cno} has rental or payment history and cannot be deleted. You can mark it Inactive instead.`
        );
    }

    const nextCarts = db.carts.filter((c) => c.cno !== cno);
    if (nextCarts.length === db.carts.length) {
      throw new Error(`Cart ${cno} not found.`);
    }

    db.carts = nextCarts;
    saveDb(db);
  },
};
