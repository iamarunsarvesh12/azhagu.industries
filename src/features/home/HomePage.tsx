import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MoneyText } from '@/components/common/MoneyText';
import { DateText } from '@/components/common/DateText';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, TableLoadingSkeleton } from '@/components/common/StateViews';
import { formatCycleLabel } from '@/lib/format';
import { dashboardService } from '@/services/dashboardService';
import type { DashboardData } from '@/types';
import { KpiCard } from './KpiCard';
import { PaymentFormModal } from '@/features/payments/PaymentFormModal';

export function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedCno, setSelectedCno] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const summary = await dashboardService.getSummary();
      setData(summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Home" subtitle="Daily overview of carts, rentals, and pending dues." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white animate-pulse"
            />
          ))}
        </div>
        <TableLoadingSkeleton rows={4} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <PageHeader title="Home" subtitle="Daily overview of carts, rentals, and pending dues." />
        <ErrorState message={error ?? 'Unable to load dashboard'} onRetry={fetchSummary} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Home"
        subtitle="Daily overview of carts, active rentals, and pending dues."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link to="/carts">Manage Carts</Link>
            </Button>
            <Button
              onClick={() => {
                setSelectedCno(null);
                setPaymentOpen(true);
              }}
            >
              <IndianRupee className="h-4 w-4" />
              Record Payment
            </Button>
          </div>
        }
      />

      {/* Key Counts (GSAP one-time count-up) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Pending Dues"
          value={data.totalPendingAmount}
          isCurrency
          helperText={`Across ${data.pendingCustomersCount} unpaid rentals`}
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="amber"
        />
        <KpiCard
          label="Rented Carts"
          value={data.rentedCarts}
          helperText={`${data.freeActiveCarts} Active carts free`}
          icon={<Users className="h-5 w-5" />}
          accent="blue"
        />
        <KpiCard
          label="Active Carts"
          value={data.activeCarts}
          helperText={`Out of ${data.totalCarts} total carts`}
          icon={<ShoppingCart className="h-5 w-5" />}
          accent="slate"
        />
        <KpiCard
          label="Collected Today"
          value={data.collectedToday}
          isCurrency
          helperText="Valid credits recorded today"
          icon={<IndianRupee className="h-5 w-5" />}
          accent="green"
        />
      </div>

      {/* Pending Dues Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Pending Dues</CardTitle>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Ordered by oldest pending due date first.
            </p>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/payments">
              <span>View all payments</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {data.pendingRows.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No pending dues"
                description="All open customer rentals are currently up to date."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-y border-[#E2E8F0] bg-[#F1F5F9]">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      CNO
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Rent / Cycle
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Oldest Due
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Status
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Pending
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.pendingRows.map((row) => (
                    <tr
                      key={row.cno}
                      className="h-[52px] hover:bg-[#F8FAFC] transition-colors duration-100"
                    >
                      <td className="px-4 py-3">
                        <Link
                          to={`/carts/${encodeURIComponent(row.cno)}`}
                          className="font-semibold text-[#2563EB] hover:underline tabular-nums"
                        >
                          {row.cno}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#0F172A]">{row.customerName}</p>
                        <p className="text-xs text-[#64748B] tabular-nums">{row.customerPhone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <MoneyText amount={row.rent} className="font-medium" />
                        <span className="ml-1 text-xs text-[#64748B]">
                          / {formatCycleLabel(row.rentCycle)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#475569]">
                        <DateText date={row.oldestPendingDate} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.standing} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#B45309] tabular-nums">
                          <MoneyText amount={row.pendingAmount} /> ({row.pendingCount})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedCno(row.cno);
                            setPaymentOpen(true);
                          }}
                        >
                          Collect
                        </Button>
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
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        editingPayment={null}
        preselectedCno={selectedCno}
        onSaved={fetchSummary}
      />
    </div>
  );
}
