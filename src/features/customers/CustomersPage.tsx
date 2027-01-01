import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Eye, Lock, Pencil, Plus, Search } from 'lucide-react';
import { useAuth } from '@/app/auth-context';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { MoneyText } from '@/components/common/MoneyText';
import { DateText } from '@/components/common/DateText';
import { EmptyState, ErrorState, TableLoadingSkeleton } from '@/components/common/StateViews';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCycleLabel } from '@/lib/format';
import { customerService } from '@/services/customerService';
import type { CustomerView, PaymentStanding } from '@/types';
import { CustomerFormModal } from './CustomerFormModal';
import { CustomerDetailDrawer } from './CustomerDetailDrawer';
import { CloseCustomerModal } from './CloseCustomerModal';

const columnHelper = createColumnHelper<CustomerView>();

export function CustomersPage() {
  const { isAdmin } = useAuth();
  const [customers, setCustomers] = useState<CustomerView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'OPEN' | 'CLOSED' | 'ALL'>('OPEN');
  const [standingFilter, setStandingFilter] = useState<PaymentStanding | 'ALL'>('ALL');

  // Modals & Drawers
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerView | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<CustomerView | null>(null);
  const [closingCustomer, setClosingCustomer] = useState<CustomerView | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await customerService.list();
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (periodFilter === 'OPEN' && !c.isOpen) return false;
      if (periodFilter === 'CLOSED' && c.isOpen) return false;
      if (standingFilter !== 'ALL' && c.standing !== standingFilter) return false;
      if (q) {
        const matchCno = c.cno.toLowerCase().includes(q);
        const matchName = c.name.toLowerCase().includes(q);
        const matchPhone = c.phone.includes(q);
        const matchPlace = c.place.toLowerCase().includes(q);
        if (!matchCno && !matchName && !matchPhone && !matchPlace) return false;
      }
      return true;
    });
  }, [customers, search, periodFilter, standingFilter]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('cno', {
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
      columnHelper.display({
        id: 'customer',
        header: 'Customer',
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div>
              <p className="font-medium text-[#0F172A]">{c.name}</p>
              <p className="text-xs text-[#64748B] tabular-nums">{c.phone}</p>
            </div>
          );
        },
      }),
      columnHelper.accessor('place', {
        header: 'Place',
        cell: (info) => <span className="text-[#475569]">{info.getValue()}</span>,
      }),
      columnHelper.display({
        id: 'rent',
        header: 'Rent / Cycle',
        cell: ({ row }) => (
          <div>
            <MoneyText amount={row.original.rent} className="font-medium text-[#0F172A]" />
            <span className="ml-1 text-xs text-[#64748B]">
              / {formatCycleLabel(row.original.rentCycle)}
            </span>
          </div>
        ),
      }),
      columnHelper.accessor('startDate', {
        header: 'Start Date',
        cell: (info) => <DateText date={info.getValue()} className="text-[#475569]" />,
      }),
      columnHelper.display({
        id: 'pending',
        header: 'Pending',
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div className="flex items-center gap-2">
              <StatusBadge status={c.standing} />
              {c.pendingAmount > 0 && (
                <span className="text-xs font-medium text-[#B45309] tabular-nums">
                  <MoneyText amount={c.pendingAmount} /> ({c.pendingCount})
                </span>
              )}
            </div>
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: () => <span className="block text-right">Actions</span>,
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div className="flex items-center justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                title="View details"
                onClick={() => setViewingCustomer(c)}
              >
                <Eye className="h-4 w-4" />
              </Button>
              {c.isOpen && (
                <Button
                  variant="ghost"
                  size="icon"
                  title="Edit customer"
                  onClick={() => {
                    setEditingCustomer(c);
                    setFormOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              )}
              {isAdmin && c.isOpen && (
                <Button
                  variant="ghost"
                  size="icon"
                  title="Close rental & settle advance"
                  onClick={() => setClosingCustomer(c)}
                  className="text-[#B91C1C] hover:text-[#991B1B] hover:bg-[#FEE2E2]/60"
                >
                  <Lock className="h-4 w-4" />
                </Button>
              )}
            </div>
          );
        },
      }),
    ],
    [isAdmin]
  );

  const table = useReactTable({
    data: filteredCustomers,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Assign Active free carts, manage rental details, and track payment standing."
        actions={
          <Button
            onClick={() => {
              setEditingCustomer(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </Button>
        }
      />

      {/* Filters */}
      <div className="mb-4 grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white p-3.5 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search CNO, name, phone, place..."
            className="pl-9"
          />
        </div>

        <select
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value as 'OPEN' | 'CLOSED' | 'ALL')}
          aria-label="Filter by rental status"
          className="h-9 rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        >
          <option value="OPEN">Open Rentals</option>
          <option value="CLOSED">Closed History</option>
          <option value="ALL">All Rentals</option>
        </select>

        <select
          value={standingFilter}
          onChange={(e) => setStandingFilter(e.target.value as PaymentStanding | 'ALL')}
          aria-label="Filter by payment standing"
          className="h-9 rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        >
          <option value="ALL">Paid &amp; Unpaid</option>
          <option value="Unpaid">Unpaid Only</option>
          <option value="Paid">Paid Only</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <TableLoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchCustomers} />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Try switching between Open Rentals and Closed History, or assign a free cart."
        />
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white shadow-[var(--shadow-xs)]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9]">
                {table.getHeaderGroups().map((hg) => (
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
                {table.getRowModel().rows.map((row) => (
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
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs text-[#64748B] tabular-nums">
            Showing {filteredCustomers.length} of {customers.length} rental records
          </div>
        </div>
      )}

      <CustomerFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingCustomer={editingCustomer}
        onSaved={fetchCustomers}
      />

      <CustomerDetailDrawer
        customer={viewingCustomer}
        onClose={() => setViewingCustomer(null)}
        onEdit={(c) => {
          setViewingCustomer(null);
          setEditingCustomer(c);
          setFormOpen(true);
        }}
        onRequestCloseRental={(c) => {
          setViewingCustomer(null);
          setClosingCustomer(c);
        }}
      />

      <CloseCustomerModal
        customer={closingCustomer}
        onClose={() => setClosingCustomer(null)}
        onClosed={fetchCustomers}
      />
    </div>
  );
}
