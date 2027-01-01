import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, MapPin, Phone, X } from 'lucide-react';
import { useAuth } from '@/app/auth-context';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MoneyText } from '@/components/common/MoneyText';
import { DateText } from '@/components/common/DateText';
import { Button } from '@/components/ui/button';
import { formatCycleLabel } from '@/lib/format';
import type { CustomerView } from '@/types';

interface CustomerDetailDrawerProps {
  customer: CustomerView | null;
  onClose: () => void;
  onEdit: (customer: CustomerView) => void;
  onRequestCloseRental: (customer: CustomerView) => void;
}

export function CustomerDetailDrawer({
  customer,
  onClose,
  onEdit,
  onRequestCloseRental,
}: CustomerDetailDrawerProps) {
  const { isAdmin } = useAuth();

  return (
    <AnimatePresence>
      {customer && (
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
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E2E8F0] bg-white shadow-[var(--shadow-md)]"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#2563EB] tabular-nums">
                    {customer.cno}
                  </span>
                  <StatusBadge status={customer.isOpen ? 'Open' : 'Closed'} />
                  <StatusBadge status={customer.standing} />
                </div>
                <h2 className="mt-1 text-lg font-bold text-[#0F172A]">{customer.name}</h2>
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
              {/* Financial Summary */}
              <div className="grid grid-cols-3 gap-3 rounded-[var(--radius-md)] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div>
                  <p className="text-xs text-[#64748B]">Advance</p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                    <MoneyText amount={customer.advance} />
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">
                    Rent ({formatCycleLabel(customer.rentCycle)})
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                    <MoneyText amount={customer.rent} />
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Pending ({customer.pendingCount})</p>
                  <p className="mt-1 text-sm font-semibold text-[#B45309]">
                    <MoneyText amount={customer.pendingAmount} />
                  </p>
                </div>
              </div>

              {/* Rental & Contact Details */}
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[#E2E8F0] p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Cart Type</span>
                  <span className="font-medium text-[#0F172A]">{customer.cartType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Start Date</span>
                  <DateText date={customer.startDate} className="font-medium text-[#0F172A]" />
                </div>
                {customer.closeDate && (
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Close Date</span>
                    <DateText date={customer.closeDate} className="font-medium text-[#0F172A]" />
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Timing</span>
                  <span className="font-medium text-[#0F172A]">{customer.timing}</span>
                </div>
                <div className="flex items-start justify-between gap-4 pt-1 border-t border-[#E2E8F0]">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <Phone className="h-3.5 w-3.5" /> Phone
                  </span>
                  <span className="text-right font-medium text-[#0F172A] tabular-nums">
                    {customer.phone}
                    {customer.altPhone ? ` / ${customer.altPhone}` : ''}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <MapPin className="h-3.5 w-3.5" /> Place
                  </span>
                  <span className="text-right font-medium text-[#0F172A]">{customer.place}</span>
                </div>
                <div className="pt-1">
                  <p className="text-xs text-[#64748B]">Address</p>
                  <p className="mt-0.5 text-sm text-[#0F172A]">{customer.address}</p>
                </div>
              </div>

              {/* Documents */}
              {(customer.photo || customer.idProof) && (
                <div className="grid grid-cols-2 gap-3">
                  {customer.photo && (
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-[#64748B]">Customer Photo</p>
                      <img
                        src={customer.photo}
                        alt={customer.name}
                        className="h-32 w-full rounded-[var(--radius-sm)] border border-[#E2E8F0] object-cover"
                      />
                    </div>
                  )}
                  {customer.idProof && (
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-[#64748B]">ID Proof</p>
                      <img
                        src={customer.idProof}
                        alt="ID Proof"
                        className="h-32 w-full rounded-[var(--radius-sm)] border border-[#E2E8F0] object-cover"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] px-6 py-4">
              <div className="flex items-center gap-2">
                {customer.isOpen && (
                  <Button variant="outline" onClick={() => onEdit(customer)}>
                    Edit
                  </Button>
                )}
                {isAdmin && customer.isOpen && (
                  <Button
                    variant="destructive"
                    onClick={() => onRequestCloseRental(customer)}
                  >
                    Close Rental
                  </Button>
                )}
              </div>

              {isAdmin && (
                <Button asChild>
                  <Link to={`/carts/${encodeURIComponent(customer.cno)}`} onClick={onClose}>
                    <span>CNO Profile</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
