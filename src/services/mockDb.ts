import type { Cart, Customer, Due, Payment } from '@/types';

export interface MockDatabase {
  carts: Cart[];
  customers: Customer[];
  dues: Due[];
  payments: Payment[];
}

const STORAGE_KEY = 'azhagu_cms_db_v1';

const SEED_DATA: MockDatabase = {
  carts: [
    { cno: 'AZ-101', ctype: 'Glass – Three Wheel', status: 'Active' },
    { cno: 'AZ-102', ctype: 'Steel – Three Wheel', status: 'Active' },
    { cno: 'AZ-103', ctype: 'Glass – Four Wheel', status: 'Active' },
    { cno: 'AZ-104', ctype: 'Steel – Four Wheel', status: 'Active' },
    { cno: 'AZ-105', ctype: 'WOT – Three Wheel', status: 'Active' },
    { cno: 'AZ-106', ctype: 'WT – Three Wheel', status: 'Active' },
    { cno: 'AZ-107', ctype: 'WOT – Four Wheel', status: 'Active' },
    { cno: 'AZ-108', ctype: 'WT – Four Wheel', status: 'Active' },
    { cno: 'AZ-109', ctype: 'WB – Four Wheel', status: 'Active' },
    { cno: 'AZ-110', ctype: 'Steel – Three Wheel', status: 'Active' },
    { cno: 'AZ-111', ctype: 'Glass – Three Wheel', status: 'Inactive' },
    { cno: 'AZ-112', ctype: 'WOT – Four Wheel', status: 'Inactive' },
    { cno: 'AZ-113', ctype: 'WB – Four Wheel', status: 'Unidentified' },
    { cno: 'AZ-114', ctype: 'WT – Three Wheel', status: 'Active' },
  ],
  customers: [
    {
      rentalId: 'RNT-0001',
      cno: 'AZ-101',
      name: 'Muruganandam S',
      phone: '9842156789',
      altPhone: '9443123456',
      startDate: '2026-11-10',
      closeDate: null,
      advance: 5000,
      rent: 250,
      rentCycle: 'daily',
      timing: '6:00 AM – 10:00 PM',
      place: 'Gandhipuram Bus Stand',
      address: '14, Cross Cut Road, Gandhipuram, Coimbatore 641012',
    },
    {
      rentalId: 'RNT-0002',
      cno: 'AZ-102',
      name: 'Selvakumar R',
      phone: '9789045123',
      startDate: '2026-10-01',
      closeDate: null,
      advance: 6000,
      rent: 1500,
      rentCycle: 'weekly',
      timing: '5:30 AM – 9:30 PM',
      place: 'RS Puram Market',
      address: '88, DB Road, RS Puram, Coimbatore 641002',
    },
    {
      rentalId: 'RNT-0003',
      cno: 'AZ-103',
      name: 'Karthikeyan V',
      phone: '9944211890',
      altPhone: '9843099881',
      startDate: '2026-09-15',
      closeDate: null,
      advance: 8000,
      rent: 5500,
      rentCycle: 'monthly',
      timing: '4:00 PM – 11:00 PM',
      place: 'Race Course Road',
      address: '22, Thomas Park, Race Course, Coimbatore 641018',
    },
    {
      rentalId: 'RNT-0004',
      cno: 'AZ-104',
      name: 'Lakshmi Narayanan',
      phone: '9600123789',
      startDate: '2026-12-01',
      closeDate: null,
      advance: 4500,
      rent: 300,
      rentCycle: 'daily',
      timing: '7:00 AM – 9:00 PM',
      place: 'Ukkadam Market',
      address: '5, Oppanakara Street, Town Hall, Coimbatore 641001',
    },
    {
      rentalId: 'RNT-0005',
      cno: 'AZ-105',
      name: 'Senthil Nathan K',
      phone: '9500345612',
      startDate: '2026-11-20',
      closeDate: null,
      advance: 4000,
      rent: 1400,
      rentCycle: 'weekly',
      timing: '6:00 AM – 8:00 PM',
      place: 'Peelamedu IT Park Gate',
      address: '31, Avinashi Road, Peelamedu, Coimbatore 641004',
    },
    {
      rentalId: 'RNT-0006',
      cno: 'AZ-108',
      name: 'Arumugam P',
      phone: '9442188765',
      startDate: '2026-12-10',
      closeDate: null,
      advance: 7000,
      rent: 6000,
      rentCycle: 'monthly',
      timing: '8:00 AM – 10:00 PM',
      place: 'Singanallur Signal',
      address: '102, Trichy Road, Singanallur, Coimbatore 641005',
    },
    // Closed historical rentals
    {
      rentalId: 'RNT-0000',
      cno: 'AZ-101',
      name: 'Ramesh Babu M',
      phone: '9894011223',
      startDate: '2026-06-01',
      closeDate: '2026-10-31',
      advance: 5000,
      rent: 250,
      rentCycle: 'daily',
      timing: '6:00 AM – 9:00 PM',
      place: 'Brookefields Gate',
      address: '9, Krishnaswamy Mudaliar Rd, Coimbatore 641001',
    },
    {
      rentalId: 'RNT-0099',
      cno: 'AZ-106',
      name: 'Velusamy T',
      phone: '9360123450',
      startDate: '2026-08-01',
      closeDate: '2026-11-15',
      advance: 4000,
      rent: 1200,
      rentCycle: 'weekly',
      timing: '5:00 PM – 10:30 PM',
      place: 'Saibaba Colony',
      address: '45, NSR Road, Saibaba Colony, Coimbatore 641011',
    },
  ],
  dues: [
    // AZ-101 (Muruganandam S): 3 daily dues, 1st cleared, 2nd partial, 3rd unpaid
    { id: 'DUE-101', rentalId: 'RNT-0001', pendingDate: '2026-12-24', amount: 250 },
    { id: 'DUE-102', rentalId: 'RNT-0001', pendingDate: '2026-12-25', amount: 250 },
    { id: 'DUE-103', rentalId: 'RNT-0001', pendingDate: '2026-12-26', amount: 250 },
    { id: 'DUE-104', rentalId: 'RNT-0001', pendingDate: '2026-12-27', amount: 250 },

    // AZ-102 (Selvakumar R): 2 weekly dues, both cleared (Paid)
    { id: 'DUE-201', rentalId: 'RNT-0002', pendingDate: '2026-12-14', amount: 1500 },
    { id: 'DUE-202', rentalId: 'RNT-0002', pendingDate: '2026-12-21', amount: 1500 },

    // AZ-103 (Karthikeyan V): 2 monthly dues, 1 cleared, 1 pending
    { id: 'DUE-301', rentalId: 'RNT-0003', pendingDate: '2026-11-15', amount: 5500 },
    { id: 'DUE-302', rentalId: 'RNT-0003', pendingDate: '2026-12-15', amount: 5500 },

    // AZ-104 (Lakshmi Narayanan): 3 daily dues, unpaid
    { id: 'DUE-401', rentalId: 'RNT-0004', pendingDate: '2026-12-25', amount: 300 },
    { id: 'DUE-402', rentalId: 'RNT-0004', pendingDate: '2026-12-26', amount: 300 },
    { id: 'DUE-403', rentalId: 'RNT-0004', pendingDate: '2026-12-27', amount: 300 },

    // AZ-105 (Senthil Nathan K): 2 weekly dues, 1st cleared, 2nd partial
    { id: 'DUE-501', rentalId: 'RNT-0005', pendingDate: '2026-12-18', amount: 1400 },
    { id: 'DUE-502', rentalId: 'RNT-0005', pendingDate: '2026-12-25', amount: 1400 },

    // AZ-108 (Arumugam P): 1 monthly due, paid
    { id: 'DUE-601', rentalId: 'RNT-0006', pendingDate: '2026-12-10', amount: 6000 },

    // Historical closed rental AZ-101 (Ramesh Babu M)
    { id: 'DUE-001', rentalId: 'RNT-0000', pendingDate: '2026-10-30', amount: 250 },
  ],
  payments: [
    // AZ-101: 400 paid (clears DUE-101 250 + 150 of DUE-102, leaving 100 on DUE-102 + 250 + 250 = 600 pending)
    {
      id: 'PAY-1001',
      rentalId: 'RNT-0001',
      creditDate: '2026-12-25',
      amount: 400,
      recordedBy: 'Admin',
      cancelled: false,
    },
    // Cancelled payment example
    {
      id: 'PAY-1002',
      rentalId: 'RNT-0001',
      creditDate: '2026-12-26',
      amount: 500,
      recordedBy: 'Worker',
      cancelled: true,
      cancelReason: 'Duplicate UPI entry — customer paid cash later',
    },
    // AZ-102: 3000 paid (all cleared)
    {
      id: 'PAY-1003',
      rentalId: 'RNT-0002',
      creditDate: '2026-12-15',
      amount: 1500,
      recordedBy: 'Worker',
      cancelled: false,
    },
    {
      id: 'PAY-1004',
      rentalId: 'RNT-0002',
      creditDate: '2026-12-22',
      amount: 1500,
      recordedBy: 'Admin',
      cancelled: false,
    },
    // AZ-103: 5500 paid (1st month cleared, Dec 15 pending)
    {
      id: 'PAY-1005',
      rentalId: 'RNT-0003',
      creditDate: '2026-11-16',
      amount: 5500,
      recordedBy: 'Admin',
      cancelled: false,
    },
    // AZ-105: 2000 paid (clears DUE-501 1400 + 600 of DUE-502, leaving 800 pending)
    {
      id: 'PAY-1006',
      rentalId: 'RNT-0005',
      creditDate: '2026-12-26',
      amount: 2000,
      recordedBy: 'Worker',
      cancelled: false,
    },
    // AZ-108: 6000 paid today
    {
      id: 'PAY-1007',
      rentalId: 'RNT-0006',
      creditDate: '2026-12-27',
      amount: 6000,
      recordedBy: 'Admin',
      cancelled: false,
    },
    // Historical closed rental
    {
      id: 'PAY-0900',
      rentalId: 'RNT-0000',
      creditDate: '2026-10-31',
      amount: 250,
      recordedBy: 'Admin',
      cancelled: false,
    },
  ],
};

function clone<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

export function loadDb(): MockDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = clone(SEED_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as MockDatabase;
  } catch {
    return clone(SEED_DATA);
  }
}

export function saveDb(db: MockDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors in mock mode
  }
}

export function resetDb(): MockDatabase {
  const initial = clone(SEED_DATA);
  saveDb(initial);
  return initial;
}

export async function simulateLatency(ms = 140): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
