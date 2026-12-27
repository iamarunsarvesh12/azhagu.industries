import type { Role, User } from '@/types';
import { simulateLatency } from './mockDb';

const SESSION_KEY = 'azhagu_cms_user_v1';

const DEMO_USERS: Record<string, { password: string; user: User }> = {
  admin: {
    password: 'admin123',
    user: { username: 'admin', name: 'Azhagu Admin', role: 'admin' },
  },
  worker: {
    password: 'worker123',
    user: { username: 'worker', name: 'Office Worker', role: 'worker' },
  },
};

export const authService = {
  async login(username: string, password: string): Promise<User> {
    await simulateLatency(180);
    const normalized = username.trim().toLowerCase();
    const record = DEMO_USERS[normalized];

    if (!record || record.password !== password) {
      throw new Error('Invalid username or password. Use demo credentials: admin or worker.');
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(record.user));
    return record.user;
  },

  async loginDemo(role: Role): Promise<User> {
    await simulateLatency(150);
    const user = DEMO_USERS[role].user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    await simulateLatency(80);
    localStorage.removeItem(SESSION_KEY);
  },
};
