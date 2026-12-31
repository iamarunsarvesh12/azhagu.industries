import { useEffect, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Upload } from 'lucide-react';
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
import { RENT_CYCLES, type CartView, type CustomerView } from '@/types';
import { cartService } from '@/services/cartService';
import { customerService } from '@/services/customerService';
import { todayISO } from '@/lib/format';

const customerSchema = z.object({
  cno: z.string().min(1, 'Please select an Active, Free cart'),
  name: z.string().trim().min(2, 'Customer name is required'),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  altPhone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{10}$/.test(v), 'Enter a valid 10-digit alternate phone')
    .optional(),
  startDate: z.string().min(1, 'Start date is required'),
  advance: z.coerce.number().min(0, 'Advance cannot be negative'),
  rent: z.coerce.number().positive('Rent must be greater than 0'),
  rentCycle: z.enum(RENT_CYCLES),
  timing: z.string().trim().min(1, 'Timing is required'),
  place: z.string().trim().min(1, 'Business place is required'),
  address: z.string().trim().min(3, 'Address is required'),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCustomer: CustomerView | null;
  onSaved: () => void;
}

export function CustomerFormModal({
  open,
  onOpenChange,
  editingCustomer,
  onSaved,
}: CustomerFormModalProps) {
  const isEdit = Boolean(editingCustomer);
  const [assignableCarts, setAssignableCarts] = useState<CartView[]>([]);
  const [photoData, setPhotoData] = useState<string | undefined>(undefined);
  const [idProofData, setIdProofData] = useState<string | undefined>(undefined);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      cno: '',
      name: '',
      phone: '',
      altPhone: '',
      startDate: todayISO(),
      advance: 5000,
      rent: 250,
      rentCycle: 'daily',
      timing: '6:00 AM – 10:00 PM',
      place: '',
      address: '',
    },
  });

  useEffect(() => {
    if (!open) return;

    if (!isEdit) {
      cartService.listAssignable().then((carts) => {
        setAssignableCarts(carts);
        reset({
          cno: carts[0]?.cno ?? '',
          name: '',
          phone: '',
          altPhone: '',
          startDate: todayISO(),
          advance: 5000,
          rent: 250,
          rentCycle: 'daily',
          timing: '6:00 AM – 10:00 PM',
          place: '',
          address: '',
        });
      });
      setPhotoData(undefined);
      setIdProofData(undefined);
    } else if (editingCustomer) {
      reset({
        cno: editingCustomer.cno,
        name: editingCustomer.name,
        phone: editingCustomer.phone,
        altPhone: editingCustomer.altPhone ?? '',
        startDate: editingCustomer.startDate,
        advance: editingCustomer.advance,
        rent: editingCustomer.rent,
        rentCycle: editingCustomer.rentCycle,
        timing: editingCustomer.timing,
        place: editingCustomer.place,
        address: editingCustomer.address,
      });
      setPhotoData(editingCustomer.photo);
      setIdProofData(editingCustomer.idProof);
    }
  }, [open, isEdit, editingCustomer, reset]);

  const handleFileUpload = async (file: File) => {
    try {
      const result = await customerService.uploadFile(file);
      return result.path; // Assuming path is returned
    } catch (err) {
      toast.error('File upload failed');
      return undefined;
    }
  };

  const handleFileChange = async (
    e: ChangeEvent<HTMLInputElement>,
    setter: (val: string | undefined) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = await handleFileUpload(file);
    if (path) setter(path);
  };

  const onSubmit = async (values: CustomerFormValues) => {
    try {
      if (isEdit && editingCustomer) {
        await customerService.update(editingCustomer.rentalId, {
          ...values,
          photo: photoData,
          idProof: idProofData,
        });
        toast.success(`Customer ${values.name} updated`);
      } else {
        await customerService.create({
          ...values,
          photo: photoData,
          idProof: idProofData,
        });
        toast.success(`Assigned cart ${values.cno} to ${values.name}`);
      }
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save customer');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Edit Customer (${editingCustomer?.cno})` : 'Assign Cart to Customer'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update customer contact, rent terms, or documents.'
              : 'Only Active and Free carts are available for assignment.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* CNO */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-cno">Cart CNO</Label>
              {isEdit ? (
                <Input id="cust-cno" disabled value={editingCustomer?.cno ?? ''} className="tabular-nums" />
              ) : (
                <select
                  id="cust-cno"
                  className="flex h-9 w-full rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  {...register('cno')}
                >
                  {assignableCarts.length === 0 ? (
                    <option value="">No Active Free carts available</option>
                  ) : (
                    assignableCarts.map((cart) => (
                      <option key={cart.cno} value={cart.cno}>
                        {cart.cno} — {cart.ctype}
                      </option>
                    ))
                  )}
                </select>
              )}
              {errors.cno && <p className="text-xs text-[#B91C1C]">{errors.cno.message}</p>}
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">Customer Name</Label>
              <Input id="cust-name" placeholder="Full name" {...register('name')} />
              {errors.name && <p className="text-xs text-[#B91C1C]">{errors.name.message}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-phone">Phone (10 digits)</Label>
              <Input id="cust-phone" placeholder="9842156789" className="tabular-nums" {...register('phone')} />
              {errors.phone && <p className="text-xs text-[#B91C1C]">{errors.phone.message}</p>}
            </div>

            {/* Alt Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-alt-phone">Alternate Phone (Optional)</Label>
              <Input
                id="cust-alt-phone"
                placeholder="Optional 10-digit number"
                className="tabular-nums"
                {...register('altPhone')}
              />
              {errors.altPhone && (
                <p className="text-xs text-[#B91C1C]">{errors.altPhone.message}</p>
              )}
            </div>

            {/* Start Date */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-start">Start Date</Label>
              <Input id="cust-start" type="date" className="tabular-nums" {...register('startDate')} />
              {errors.startDate && (
                <p className="text-xs text-[#B91C1C]">{errors.startDate.message}</p>
              )}
            </div>

            {/* Rent Cycle */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-cycle">Rent Cycle</Label>
              <select
                id="cust-cycle"
                className="flex h-9 w-full rounded-[var(--radius-sm)] border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] capitalize focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                {...register('rentCycle')}
              >
                {RENT_CYCLES.map((cycle) => (
                  <option key={cycle} value={cycle} className="capitalize">
                    {cycle}
                  </option>
                ))}
              </select>
            </div>

            {/* Advance */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-advance">Advance Deposit (₹)</Label>
              <Input
                id="cust-advance"
                type="number"
                min={0}
                className="tabular-nums"
                {...register('advance')}
              />
              {errors.advance && (
                <p className="text-xs text-[#B91C1C]">{errors.advance.message}</p>
              )}
            </div>

            {/* Rent */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-rent">Rent Amount (₹)</Label>
              <Input
                id="cust-rent"
                type="number"
                min={1}
                className="tabular-nums"
                {...register('rent')}
              />
              {errors.rent && <p className="text-xs text-[#B91C1C]">{errors.rent.message}</p>}
            </div>

            {/* Timing */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-timing">Operating Timing</Label>
              <Input id="cust-timing" placeholder="6:00 AM – 10:00 PM" {...register('timing')} />
              {errors.timing && <p className="text-xs text-[#B91C1C]">{errors.timing.message}</p>}
            </div>

            {/* Place */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-place">Business Place</Label>
              <Input id="cust-place" placeholder="e.g. Gandhipuram Bus Stand" {...register('place')} />
              {errors.place && <p className="text-xs text-[#B91C1C]">{errors.place.message}</p>}
            </div>
          </div>

          {/* Address */}
          <div className="space-y-1.5">
            <Label htmlFor="cust-address">Residential Address</Label>
            <Input id="cust-address" placeholder="Full street address" {...register('address')} />
            {errors.address && <p className="text-xs text-[#B91C1C]">{errors.address.message}</p>}
          </div>

          {/* Photo & ID Proof */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cust-photo">Customer Photo (Optional)</Label>
              <label
                htmlFor="cust-photo"
                className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569] hover:border-[#2563EB]"
              >
                <Upload className="h-4 w-4 text-[#2563EB]" />
                <span>{photoData ? 'Photo attached (click to replace)' : 'Upload photo'}</span>
                <input
                  id="cust-photo"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, setPhotoData)}
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-id">ID Proof (Optional)</Label>
              <label
                htmlFor="cust-id"
                className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569] hover:border-[#2563EB]"
              >
                <Upload className="h-4 w-4 text-[#2563EB]" />
                <span>{idProofData ? 'ID Proof attached (click to replace)' : 'Upload ID proof'}</span>
                <input
                  id="cust-id"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, setIdProofData)}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || (!isEdit && assignableCarts.length === 0)}>
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Assign Cart'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
