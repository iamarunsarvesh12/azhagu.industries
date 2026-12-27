import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Phone, User, X } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import type { CartView } from '@/types';

interface CartDetailDrawerProps {
  cart: CartView | null;
  onClose: () => void;
  onEdit: (cart: CartView) => void;
}

export function CartDetailDrawer({ cart, onClose, onEdit }: CartDetailDrawerProps) {
  return (
    <AnimatePresence>
      {cart && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-[#0F172A]/35"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E2E8F0] bg-white shadow-[var(--shadow-md)]"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Cart Overview
                </p>
                <h2 className="text-lg font-bold text-[#0F172A] tabular-nums">{cart.cno}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-[var(--radius-sm)] p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-2 gap-4 rounded-[var(--radius-md)] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div>
                  <p className="text-xs text-[#64748B]">Cart Type</p>
                  <p className="mt-1 text-sm font-medium text-[#0F172A]">{cart.ctype}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Operational Status</p>
                  <div className="mt-1">
                    <StatusBadge status={cart.status} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Occupancy (Calculated)</p>
                  <div className="mt-1">
                    <StatusBadge status={cart.occupancy} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Rental History</p>
                  <p className="mt-1 text-sm font-medium text-[#0F172A]">
                    {cart.hasHistory ? 'Has history (Protected)' : 'No history'}
                  </p>
                </div>
              </div>

              {cart.occupancy === 'Rented' && cart.currentCustomerName ? (
                <div className="rounded-[var(--radius-md)] border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                    Current Open Customer
                  </p>
                  <div className="mt-2.5 flex items-center gap-2.5 text-sm font-medium text-[#0F172A]">
                    <User className="h-4 w-4 text-[#2563EB]" />
                    <span>{cart.currentCustomerName}</span>
                  </div>
                  {cart.currentCustomerPhone && (
                    <div className="mt-1.5 flex items-center gap-2.5 text-sm text-[#475569] tabular-nums">
                      <Phone className="h-4 w-4 text-[#2563EB]" />
                      <span>{cart.currentCustomerPhone}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white p-4 text-sm text-[#475569]">
                  {cart.status === 'Active'
                    ? 'This cart is Active and Free, ready to be assigned to a customer.'
                    : `This cart is marked ${cart.status} and cannot be assigned.`}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] px-6 py-4">
              <Button variant="outline" onClick={() => onEdit(cart)}>
                Edit Cart
              </Button>
              <Button asChild>
                <Link to={`/carts/${encodeURIComponent(cart.cno)}`} onClick={onClose}>
                  <span>Open CNO Profile</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
