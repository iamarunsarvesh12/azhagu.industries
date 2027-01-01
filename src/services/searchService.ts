import type { GlobalSearchResult } from '@/types';
import { getCartOccupancy } from '@/lib/domain';
import { loadDb, simulateLatency } from './mockDb';

export const searchService = {
  async search(query: string): Promise<GlobalSearchResult[]> {
    await simulateLatency(60);
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const db = loadDb();
    const results: GlobalSearchResult[] = [];
    const seenCnos = new Set<string>();

    // Match carts by CNO
    for (const cart of db.carts) {
      if (cart.cno.toLowerCase().includes(q)) {
        const occ = getCartOccupancy(cart.cno, db.customers);
        const openCust = db.customers.find((c) => c.cno === cart.cno && c.closeDate === null);
        results.push({
          type: 'cart',
          cno: cart.cno,
          title: `${cart.cno} — ${cart.ctype}`,
          subtitle: openCust ? `Rented to ${openCust.name} (${openCust.phone})` : `${cart.status} • ${occ}`,
          badge: occ,
        });
        seenCnos.add(cart.cno);
      }
    }

    // Match customers by name or phone
    for (const cust of db.customers) {
      if (cust.name.toLowerCase().includes(q) || cust.phone.includes(q)) {
        if (!seenCnos.has(cust.cno) || cust.closeDate === null) {
          results.push({
            type: 'customer',
            cno: cust.cno,
            title: `${cust.name} (${cust.cno})`,
            subtitle: `${cust.phone} • ${cust.place}`,
            badge: cust.closeDate === null ? 'Open' : 'Closed',
          });
        }
      }
    }

    return results.slice(0, 8);
  },
};
