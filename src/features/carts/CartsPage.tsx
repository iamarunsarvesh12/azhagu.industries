import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, TableLoadingSkeleton } from '@/components/common/StateViews';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  CART_STATUSES,
  CART_TYPES,
  type CartStatus,
  type CartType,
  type CartView,
  type OccupancyStatus,
} from '@/types';
import { cartService } from '@/services/cartService';
import { CartFormModal } from './CartFormModal';
import { CartDetailDrawer } from './CartDetailDrawer';

const columnHelper = createColumnHelper<CartView>();

export function CartsPage() {
  const [carts, setCarts] = useState<CartView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<CartType | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<CartStatus | 'ALL'>('ALL');
  const [occupancyFilter, setOccupancyFilter] = useState<OccupancyStatus | 'ALL'>('ALL');

  // Modals & Drawers
  const [formOpen, setFormOpen] = useState(false);
  const [editingCart, setEditingCart] = useState<CartView | null>(null);
  const [viewingCart, setViewingCart] = useState<CartView | null>(null);
  const [deletingCart, setDeletingCart] = useState<CartView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCarts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await cartService.list();
      setCarts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load carts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCarts();
  }, [fetchCarts]);

  const filteredCarts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return carts.filter((cart) => {
      if (typeFilter !== 'ALL' && cart.ctype !== typeFilter) return false;
      if (statusFilter !== 'ALL' && cart.status !== statusFilter) return false;
      if (occupancyFilter !== 'ALL' && cart.occupancy !== occupancyFilter) return false;
      if (q) {
        const matchesCno = cart.cno.toLowerCase().includes(q);
        const matchesCustomer = cart.currentCustomerName?.toLowerCase().includes(q) ?? false;
        const matchesPhone = cart.currentCustomerPhone?.includes(q) ?? false;
        if (!matchesCno && !matchesCustomer && !matchesPhone) return false;
      }
      return true;
    });
  }, [carts, search, typeFilter, statusFilter, occupancyFilter]);

  const handleConfirmDelete = async () => {
    if (!deletingCart) return;
    setIsDeleting(true);
    try {
      await cartService.remove(deletingCart.cno);
      toast.success(`Cart ${deletingCart.cno} deleted`);
      setDeletingCart(null);
      fetchCarts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete cart');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor('cno', {
        header: 'CNO',
        cell: (info) => (
          <Link
            to={`/carts/${encodeURIComponent(info.getValue())}`}
            className="font-semibold text-[#2563EB] hover:underline tabular-nums"
          >
            {info.getValue()}
          </Link>
        ),
      }),
      columnHelper.accessor('ctype', {
        header: 'Cart Type',
        cell: (info) => <span className="text-[#0F172A]">{info.getValue()}</span>,
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => <StatusBadge status={info.getValue()} />,
      }),
      columnHelper.accessor('occupancy', {
        header: 'Availability',
        cell: (info) => <StatusBadge status={info.getValue()} />,
      }),
      columnHelper.display({
        id: 'currentCustomer',
        header: 'Current Customer',
        cell: ({ row }) => {
          const c = row.original;
          if (!c.currentCustomerName) {
            return <span className="text-[#64748B]">—</span>;
          }
          return (
            <div>
              <p className="font-medium text-[#0F172A]">{c.currentCustomerName}</p>
              {c.currentCustomerPhone && (
                <p className="text-xs text-[#64748B] tabular-nums">{c.currentCustomerPhone}</p>
              )}
            </div>
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: () => <span className="block text-right">Actions</span>,
        cell: ({ row }) => {
          const cart = row.original;
          return (
            <div className="flex items-center justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                title="View details"
                onClick={() => setViewingCart(cart)}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Edit cart"
                onClick={() => {
                  setEditingCart(cart);
                  setFormOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title={
                  cart.hasHistory
                    ? 'Cannot delete cart with rental history'
                    : 'Delete cart'
                }
                disabled={cart.hasHistory}
                onClick={() => setDeletingCart(cart)}
                className="text-[#B91C1C] hover:text-[#991B1B] hover:bg-[#FEE2E2]/60 disabled:text-[#CBD5E1]"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        },
      }),
    ],
    []
  );

  const table = useReactTable({
    data: filteredCarts,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div>
      <PageHeader
        title="Carts"
        subtitle="Manage cart inventory, types, operational status, and availability."
        actions={
          <Button
            onClick={() => {
              setEditingCart(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Cart
          </Button>
        }
      />

      {/* Filter Toolbar */}
      <div className="mb-4 grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search CNO or customer..."
            className="pl-9"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as CartType | 'ALL')}
          aria-label="Filter by cart type"
          className="h-9 rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        >
          <option value="ALL">All Cart Types</option>
          {CART_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as CartStatus | 'ALL')}
          aria-label="Filter by status"
          className="h-9 rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        >
          <option value="ALL">All Statuses</option>
          {CART_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={occupancyFilter}
          onChange={(e) => setOccupancyFilter(e.target.value as OccupancyStatus | 'ALL')}
          aria-label="Filter by availability"
          className="h-9 rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        >
          <option value="ALL">Free &amp; Rented</option>
          <option value="Free">Free Only</option>
          <option value="Rented">Rented Only</option>
        </select>
      </div>

      {/* Table States */}
      {loading ? (
        <TableLoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchCarts} />
      ) : filteredCarts.length === 0 ? (
        <EmptyState
          title="No carts found"
          description={
            carts.length === 0
              ? 'Add your first cart to start tracking rentals.'
              : 'Try adjusting your search or filter criteria.'
          }
          action={
            carts.length === 0 ? (
              <Button
                onClick={() => {
                  setEditingCart(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Cart
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('ALL');
                  setStatusFilter('ALL');
                  setOccupancyFilter('ALL');
                }}
              >
                Clear filters
              </Button>
            )
          }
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
            Showing {filteredCarts.length} of {carts.length} carts
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <CartFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingCart={editingCart}
        onSaved={fetchCarts}
      />

      {/* Detail Drawer */}
      <CartDetailDrawer
        cart={viewingCart}
        onClose={() => setViewingCart(null)}
        onEdit={(cart) => {
          setViewingCart(null);
          setEditingCart(cart);
          setFormOpen(true);
        }}
      />

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deletingCart)} onOpenChange={(o) => !o && setDeletingCart(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Cart {deletingCart?.cno}?</DialogTitle>
            <DialogDescription>
              This permanently removes the cart from inventory. Carts with rental history cannot be
              deleted.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeletingCart(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete Cart'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
