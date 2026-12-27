import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CART_STATUSES, CART_TYPES, type CartView } from '@/types';
import { cartService } from '@/services/cartService';

const cartSchema = z.object({
  cno: z
    .string()
    .trim()
    .min(2, 'CNO must be at least 2 characters')
    .max(20, 'CNO is too long')
    .regex(/^[A-Za-z0-9-]+$/, 'Use letters, numbers, and hyphens only'),
  ctype: z.enum(CART_TYPES),
  status: z.enum(CART_STATUSES),
});

type CartFormValues = z.infer<typeof cartSchema>;

interface CartFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCart: CartView | null;
  onSaved: () => void;
}

export function CartFormModal({
  open,
  onOpenChange,
  editingCart,
  onSaved,
}: CartFormModalProps) {
  const isEdit = Boolean(editingCart);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CartFormValues>({
    resolver: zodResolver(cartSchema),
    defaultValues: {
      cno: '',
      ctype: CART_TYPES[0],
      status: 'Active',
    },
  });

  useEffect(() => {
    if (open) {
      if (editingCart) {
        reset({
          cno: editingCart.cno,
          ctype: editingCart.ctype,
          status: editingCart.status,
        });
      } else {
        reset({
          cno: '',
          ctype: CART_TYPES[0],
          status: 'Active',
        });
      }
    }
  }, [open, editingCart, reset]);

  const onSubmit = async (values: CartFormValues) => {
    try {
      if (isEdit && editingCart) {
        await cartService.update(editingCart.cno, {
          ctype: values.ctype,
          status: values.status,
        });
        toast.success(`Cart ${editingCart.cno} updated`);
      } else {
        const created = await cartService.create(values);
        toast.success(`Cart ${created.cno} added`);
      }
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save cart');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit Cart ${editingCart?.cno}` : 'Add New Cart'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the cart type or operational status.'
              : 'Register a new cart with a unique CNO.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cno">CNO (Cart Number)</Label>
            <Input
              id="cno"
              placeholder="e.g. AZ-115"
              disabled={isEdit}
              className="uppercase tabular-nums"
              {...register('cno')}
            />
            {errors.cno && <p className="text-xs text-[#B91C1C]">{errors.cno.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ctype">Cart Type</Label>
            <select
              id="ctype"
              className="flex h-9 w-full rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              {...register('ctype')}
            >
              {CART_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.ctype && <p className="text-xs text-[#B91C1C]">{errors.ctype.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              className="flex h-9 w-full rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              {...register('status')}
            >
              {CART_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {editingCart?.occupancy === 'Rented' && (
              <p className="text-xs text-[#64748B]">
                This cart is currently rented and must remain Active until closed.
              </p>
            )}
            {errors.status && <p className="text-xs text-[#B91C1C]">{errors.status.message}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Cart'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
