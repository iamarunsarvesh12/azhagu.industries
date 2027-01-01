import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Card, CardContent } from '@/components/ui/card';
import { formatINR } from '@/lib/format';

gsap.registerPlugin(useGSAP);

interface KpiCardProps {
  label: string;
  value: number;
  isCurrency?: boolean;
  helperText?: string;
  icon: ReactNode;
  accent?: 'blue' | 'amber' | 'green' | 'slate';
}

const ACCENT_MAP = {
  blue: 'bg-[#EFF6FF] text-[#2563EB]',
  amber: 'bg-[#FEF3C7] text-[#B45309]',
  green: 'bg-[#DCFCE7] text-[#15803D]',
  slate: 'bg-[#F1F5F9] text-[#334155]',
};

export function KpiCard({
  label,
  value,
  isCurrency = false,
  helperText,
  icon,
  accent = 'blue',
}: KpiCardProps) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useGSAP(
    () => {
      const el = numberRef.current;
      if (!el) return;

      const formatVal = (n: number) =>
        isCurrency ? formatINR(Math.round(n)) : String(Math.round(n));

      if (
        hasAnimated.current ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        el.textContent = formatVal(value);
        return;
      }

      hasAnimated.current = true;
      const counter = { val: 0 };
      gsap.to(counter, {
        val: value,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = formatVal(counter.val);
        },
      });
    },
    { dependencies: [value, isCurrency] }
  );

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">{label}</p>
            <p className="mt-2 text-[var(--text-kpi)] font-bold tracking-tight text-[#0F172A] tabular-nums leading-none">
              <span ref={numberRef}>
                {isCurrency ? formatINR(value) : value}
              </span>
            </p>
            {helperText && (
              <p className="mt-2 text-xs text-[#475569]">{helperText}</p>
            )}
          </div>
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] ${ACCENT_MAP[accent]}`}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
