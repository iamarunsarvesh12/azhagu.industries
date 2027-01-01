import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Ban, IndianRupee, Pencil, Plus, Search } from 'lucide-react';
import { useAuth } from '@/app/auth-context';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MoneyText } from '@/components/common/MoneyText';
import { DateText } from '@/components/common/DateText';
import { EmptyState, ErrorState, TableLoadingSkeleton } from '@/components/common/StateViews';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCycleLabel } from '@/lib/format';
import { paymentService } from '@/services/paymentService';
import type { PaymentView, PendingDueRow } from '@/types';
import { PaymentFormModal } from './PaymentFormModal';
import { CancelPaymentModal } from './CancelPaymentModal';

const paymentColumnHelper = createColumnHelper<PaymentView>();
const pendingColumnHelper = createColumnHelper<PendingDueRow>();

export function PaymentsPage() {
  const { isAdmin } = useAuth();
  const [payments, setPayments] = useState<PaymentView[]>([]);
  const [pendingRows, setPendingRows] = useState<PendingDueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'CANCELLED' | 'ALL'>('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentView | null>(null);
  const [preselectedCno, setPreselectedCno] = useState<string | null>(null);
  const [cancellingPayment, setCancellingPayment] = useState<PaymentView | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [payData, pendData] = await Promise.all([
        paymentService.listPayments(),
        paymentService.listPendingDues(),
      ]);
      setPayments(payData);
      setPendingRows(pendData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter === 'ACTIVE' && p.cancelled) return false;
      if (statusFilter === 'CANCELLED' && !p.cancelled) return false;
      if (q) {
        const matchCno = p.cno.toLowerCase().includes(q);
        const matchName = p.customerName.toLowerCase().includes(q);
        const matchPhone = p.customerPhone.includes(q);
        if (!matchCno && !matchName && !matchPhone) return false;
      }
      return true;
    });
  }, [payments, search, statusFilter]);

  const filteredPending = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pendingRows;
    return pendingRows.filter(
      (r) =>
        r.cno.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerPhone.includes(q)
    );
  }, [pendingRows, search]);

  const paymentColumns = useMemo(
    () => [
      columnHelperCno(isAdmin),
      paymentColumnHelper.display({
        id: 'customer',
        header: 'Customer',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[#0F172A]">{row.original.customerName}</p>
            <p className="text-xs text-[#64748B] tabular-nums">{row.original.customerPhone}</p>
          </div>
        ),
      }),
      paymentColumnHelper.accessor('creditDate', {
        header: 'Credit Date',
        cell: (info) => <DateText date={info.getValue()} className="text-[#475569]" />,
      }),
      paymentColumnHelper.accessor('amount', {
        header: 'Amount',
        cell: ({ row }) => (
          <MoneyText
            amount={row.original.amount}
            className={
              row.original.cancelled
                ? 'font-medium text-[#64748B] line-through'
                : 'font-semibold text-[#0F172A]'
            }
          />
        ),
      }),
      paymentColumnHelper.accessor('recordedBy', {
        header: 'Recorded By',
        cell: (info) => <span className="text-[#475569]">{info.getValue()}</span>,
      }),
      paymentColumnHelper.display({
        id: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const p = row.original;
          if (!p.cancelled) return <StatusBadge status="Paid" />;
          return (
            <div>
              <StatusBadge status="Cancelled" />
              {p.cancelReason && (
                <p className="mt-1 max-w-[220px] truncate text-xs text-[#B91C1C]" title={p.cancelReason}>
                  {p.cancelReason}
                </p>
              )}
            </div>
          );
        },
      }),
      paymentColumnHelper.display({
        id: 'actions',
        header: () => <span className="block text-right">Actions</span>,
        cell: ({ row }) => {
          const p = row.original;
          if (p.cancelled) return null;
          return (
            <div className="flex items-center justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                title="Edit payment"
                onClick={() => {
                  setEditingPayment(p);
                  setPreselectedCno(null);
                  setFormOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="icon"
                  title="Cancel payment with reason"
                  onClick={() => setCancellingPayment(p)}
                  className="text-[#B91C1C] hover:text-[#991B1B] hover:bg-[#FEE2E2]/60"
                >
                  <Ban className="h-4 w-4" />
                </Button>
              )}
            </div>
          );
        },
      }),
    ],
    [isAdmin]
  );

  const pendingColumns = useMemo(
    () => [
      pendingColumnHelper.accessor('cno', {
        header: 'CNO',
        cell: (info) =>
          isAdmin ? (
            <Link
              to={`/carts/${encodeURIComponent(info.getValue())}`}
              className="font-semibold text-[#2563EB] hover:underline tabular-nums"
            >
              {info.getValue()}
            </Link>
          ) : (
            <span className="font-semibold text-[#0F172A] tabular-nums">{info.getValue()}</span>
          ),
      }),
      pendingColumnHelper.display({
        id: 'customer',
        header: 'Customer',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[#0F172A]">{row.original.customerName}</p>
            <p className="text-xs text-[#64748B] tabular-nums">{row.original.customerPhone}</p>
          </div>
        ),
      }),
      pendingColumnHelper.display({
        id: 'rent',
        header: 'Rent / Cycle',
        cell: ({ row }) => (
          <span>
            <MoneyText amount={row.original.rent} className="font-medium text-[#0F172A]" />
            <span className="ml-1 text-xs text-[#64748B]">
              / {formatCycleLabel(row.original.rentCycle)}
            </span>
          </span>
        ),
      }),
      pendingColumnHelper.accessor('oldestPendingDate', {
        header: 'Oldest Due',
        cell: (info) => <DateText date={info.getValue()} className="text-[#475569]" />,
      }),
      pendingColumnHelper.accessor('pendingCount', {
        header: 'Pending Count',
        cell: (info) => (
          <span className="font-medium text-[#0F172A] tabular-nums">{info.getValue()}</span>
        ),
      }),
      pendingColumnHelper.accessor('pendingAmount', {
        header: 'Pending Amount',
        cell: (info) => (
          <MoneyText amount={info.getValue()} className="font-semibold text-[#B45309]" />
        ),
      }),
      pendingColumnHelper.display({
        id: 'collect',
        header: () => <span className="block text-right">Action</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditingPayment(null);
                setPreselectedCno(row.original.cno);
                setFormOpen(true);
              }}
            >
              <IndianRupee className="h-3.5 w-3.5" />
              Collect
            </Button>
          </div>
        ),
      }),
    ],
    [isAdmin]
  );

  const paymentsTable = useReactTable({
    data: filteredPayments,
    columns: paymentColumns,
    getCoreRowModel: getCoreRowModel(),
  });

  const pendingTable = useReactTable({
    data: filteredPending,
    columns: pendingColumns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle="Record rent collections (oldest due cleared first) and track pending dues."
        actions={
          <Button
            onClick={() => {
              setEditingPayment(null);
              setPreselectedCno(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Payment
          </Button>
        }
      />

      <Tabs defaultValue="payments">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="payments">All Payments</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({pendingRows.length})
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-1 max-w-lg items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search CNO, customer, or phone..."
                className="pl-9 bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ACTIVE' | 'CANCELLED' | 'ALL')}
              aria-label="Filter payments"
              className="h-9 rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="ALL">All Entries</option>
              <option value="ACTIVE">Valid Only</option>
              <option value="CANCELLED">Cancelled Only</option>
            </select>
          </div>
        </div>

        <TabsContent value="payments">
          {loading ? (
            <TableLoadingSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchData} />
          ) : filteredPayments.length === 0 ? (
            <EmptyState
              title="No payment records found"
              description="Record a payment or adjust your search filters."
            />
          ) : (
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white shadow-[var(--shadow-xs)]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9]">
                    {paymentsTable.getHeaderGroups().map((hg) => (
                      <tr key={hg.id}>
                        {hg.headers.map((header) => (
                          <th
                            key={header.id}
                            className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]"
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(header.column.columnDef.header, header.getContext())}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {paymentsTable.getRowModel().rows.map((row) => (
                      <tr
                        key={row.id}
                        className="h-[52px] hover:bg-[#F8FAFC] transition-colors duration-100"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id} className="px-4 py-3 align-middle">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending">
          {loading ? (
            <TableLoadingSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchData} />
          ) : filteredPending.length === 0 ? (
            <EmptyState
              title="All dues are cleared"
              description="There are no pending dues matching your search."
            />
          ) : (
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white shadow-[var(--shadow-xs)]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9]">
                    {pendingTable.getHeaderGroups().map((hg) => (
                      <tr key={hg.id}>
                        {hg.headers.map((header) => (
                          <th
                            key={header.id}
                            className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]"
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(header.column.columnDef.header, header.getContext())}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {pendingTable.getRowModel().rows.map((row) => (
                      <tr
                        key={row.id}
                        className="h-[52px] hover:bg-[#F8FAFC] transition-colors duration-100"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id} className="px-4 py-3 align-middle">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <PaymentFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingPayment={editingPayment}
        preselectedCno={preselectedCno}
        onSaved={fetchData}
      />

      <CancelPaymentModal
        payment={cancellingPayment}
        onClose={() => setCancellingPayment(null)}
        onCancelled={fetchData}
      />
    </div>
  );
}

function columnHelperCno(isAdmin: boolean) {
  return paymentColumnHelper.accessor('cno', {
    header: 'CNO',
    cell: (info) =>
      isAdmin ? (
        <Link
          to={`/carts/${encodeURIComponent(info.getValue())}`}
          className="font-semibold text-[#2563EB] hover:underline tabular-nums"
        >
          {info.getValue()}
        </Link>
      ) : (
        <span className="font-semibold text-[#0F172A] tabular-nums">{info.getValue()}</span>
      ),
  });
}
