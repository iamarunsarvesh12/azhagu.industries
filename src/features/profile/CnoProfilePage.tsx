import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, IndianRupee, Lock, MapPin, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MoneyText } from '@/components/common/MoneyText';
import { DateText } from '@/components/common/DateText';
import { EmptyState, ErrorState, TableLoadingSkeleton } from '@/components/common/StateViews';
import { formatCycleLabel } from '@/lib/format';
import { profileService } from '@/services/profileService';
import type { CnoProfileData } from '@/types';
import { PaymentFormModal } from '@/features/payments/PaymentFormModal';
import { CloseCustomerModal } from '@/features/customers/CloseCustomerModal';

export function CnoProfilePage() {
  const { cno = '' } = useParams<{ cno: string }>();
  const [profile, setProfile] = useState<CnoProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [closeModalOpen, setCloseModalOpen] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await profileService.getByCno(cno);
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load CNO profile');
    } finally {
      setLoading(false);
    }
  }, [cno]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-[#E2E8F0] animate-pulse" />
        <TableLoadingSkeleton rows={4} />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/carts">
            <ArrowLeft className="h-4 w-4" />
            Back to Carts
          </Link>
        </Button>
        <ErrorState message={error ?? 'Profile not found'} onRetry={fetchProfile} />
      </div>
    );
  }

  const { cart, activeCustomer, pastCustomers, payments, pendingDues } = profile;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/carts"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Carts
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
              {cart.cno}
            </h1>
            <StatusBadge status={cart.status} />
            <StatusBadge status={cart.occupancy} />
            <span className="text-sm text-[#475569]">{cart.ctype}</span>
          </div>
        </div>

        {activeCustomer && (
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setPaymentModalOpen(true)}>
              <IndianRupee className="h-4 w-4" />
              Collect Payment
            </Button>
            <Button variant="destructive" onClick={() => setCloseModalOpen(true)}>
              <Lock className="h-4 w-4" />
              Close Rental
            </Button>
          </div>
        )}
      </div>

      {/* Active Customer & Advance/Rent Summary */}
      {activeCustomer ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Active Customer</CardTitle>
              <StatusBadge status={activeCustomer.standing} />
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Name</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">{activeCustomer.name}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Phone</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-medium text-[#0F172A] tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-[#64748B]" />
                  {activeCustomer.phone}
                  {activeCustomer.altPhone ? ` / ${activeCustomer.altPhone}` : ''}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Start Date</p>
                <DateText date={activeCustomer.startDate} className="mt-0.5 block font-medium" />
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Operating Timing</p>
                <p className="mt-0.5 font-medium text-[#0F172A]">{activeCustomer.timing}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Business Place</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-medium text-[#0F172A]">
                  <MapPin className="h-3.5 w-3.5 text-[#64748B]" />
                  {activeCustomer.place}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Address</p>
                <p className="mt-0.5 text-[#0F172A]">{activeCustomer.address}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Advance &amp; Rent</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Advance Deposit</span>
                <MoneyText amount={activeCustomer.advance} className="font-semibold text-[#0F172A]" />
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">
                  Rent ({formatCycleLabel(activeCustomer.rentCycle)})
                </span>
                <MoneyText amount={activeCustomer.rent} className="font-semibold text-[#0F172A]" />
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total Paid</span>
                <MoneyText amount={activeCustomer.totalPaid} className="font-semibold text-[#15803D]" />
              </div>
              <div className="border-t border-[#E2E8F0] pt-3 flex justify-between">
                <span className="font-medium text-[#0F172A]">
                  Pending ({activeCustomer.pendingCount} dues)
                </span>
                <MoneyText
                  amount={activeCustomer.pendingAmount}
                  className="text-base font-bold text-[#B45309]"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <EmptyState
          title={`Cart ${cart.cno} is currently Free`}
          description="Assign this cart to a customer from the Customers screen to begin tracking rent."
        />
      )}

      {/* Pending Dues Breakdown */}
      {activeCustomer && (
        <Card>
          <CardHeader>
            <CardTitle>Rent Dues Breakdown (Oldest Cleared First)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {pendingDues.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-[#64748B]">No rent dues recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-y border-[#E2E8F0] bg-[#F1F5F9]">
                    <tr>
                      <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        Due Date
                      </th>
                      <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        Due Amount
                      </th>
                      <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        Paid
                      </th>
                      <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        Remaining
                      </th>
                      <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {pendingDues.map((alloc) => (
                      <tr key={alloc.due.id} className="h-[48px]">
                        <td className="px-4 py-2.5">
                          <DateText date={alloc.due.pendingDate} />
                        </td>
                        <td className="px-4 py-2.5">
                          <MoneyText amount={alloc.due.amount} />
                        </td>
                        <td className="px-4 py-2.5 text-[#15803D]">
                          <MoneyText amount={alloc.paidAmount} />
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-[#B45309]">
                          <MoneyText amount={alloc.remainingAmount} />
                        </td>
                        <td className="px-4 py-2.5">
                          <StatusBadge status={alloc.isCleared ? 'Paid' : 'Unpaid'} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Payments History */}
      <Card>
        <CardHeader>
          <CardTitle>Payments History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {payments.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-[#64748B]">No payments recorded for this cart.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-y border-[#E2E8F0] bg-[#F1F5F9]">
                  <tr>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Credit Date
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Customer
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Amount
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Recorded By
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {payments.map((p) => (
                    <tr key={p.id} className="h-[48px]">
                      <td className="px-4 py-2.5">
                        <DateText date={p.creditDate} />
                      </td>
                      <td className="px-4 py-2.5 font-medium text-[#0F172A]">
                        {p.customerName}
                      </td>
                      <td className="px-4 py-2.5">
                        <MoneyText
                          amount={p.amount}
                          className={p.cancelled ? 'line-through text-[#64748B]' : 'font-semibold'}
                        />
                      </td>
                      <td className="px-4 py-2.5 text-[#475569]">{p.recordedBy}</td>
                      <td className="px-4 py-2.5">
                        {p.cancelled ? (
                          <div>
                            <StatusBadge status="Cancelled" />
                            {p.cancelReason && (
                              <p className="mt-1 text-xs text-[#B91C1C]">{p.cancelReason}</p>
                            )}
                          </div>
                        ) : (
                          <StatusBadge status="Paid" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Past Customers */}
      <Card>
        <CardHeader>
          <CardTitle>Past Customers</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {pastCustomers.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-[#64748B]">
              No closed rental history for this cart yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-y border-[#E2E8F0] bg-[#F1F5F9]">
                  <tr>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Customer
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Period
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Advance
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Rent / Cycle
                    </th>
                    <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Total Paid
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {pastCustomers.map((pc) => (
                    <tr key={`${pc.cno}-${pc.startDate}`} className="h-[48px]">
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-[#0F172A]">{pc.name}</p>
                        <p className="text-xs text-[#64748B] tabular-nums">{pc.phone}</p>
                      </td>
                      <td className="px-4 py-2.5 text-[#475569]">
                        <DateText date={pc.startDate} /> → <DateText date={pc.closeDate} />
                      </td>
                      <td className="px-4 py-2.5">
                        <MoneyText amount={pc.advance} />
                      </td>
                      <td className="px-4 py-2.5">
                        <MoneyText amount={pc.rent} />{' '}
                        <span className="text-xs text-[#64748B]">
                          / {formatCycleLabel(pc.rentCycle)}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-[#15803D]">
                        <MoneyText amount={pc.totalPaid} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <PaymentFormModal
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        editingPayment={null}
        preselectedCno={cart.cno}
        onSaved={fetchProfile}
      />

      <CloseCustomerModal
        customer={closeModalOpen ? activeCustomer : null}
        onClose={() => setCloseModalOpen(false)}
        onClosed={fetchProfile}
      />
    </div>
  );
}
