import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Lock, ShieldCheck, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/app/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Role } from '@/types';

gsap.registerPlugin(useGSAP);

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState<Role | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.login-animate', {
        y: 14,
        opacity: 0,
        duration: 0.28,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: containerRef }
  );

  const redirectByRole = (role: Role) => {
    navigate(role === 'admin' ? '/' : '/customers', { replace: true });
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const user = await login(values.username, values.password);
      toast.success(`Welcome back, ${user.name}`);
      redirectByRole(user.role);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setServerError(msg);
    }
  };

  const handleDemoLogin = async (role: Role) => {
    setServerError(null);
    setDemoLoading(role);
    try {
      const user = await loginDemo(role);
      toast.success(`Signed in as ${user.name}`);
      redirectByRole(user.role);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Demo login failed';
      setServerError(msg);
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10"
    >
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="login-animate mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-[var(--radius-lg)] bg-[#2563EB] text-white font-bold text-lg shadow-[var(--shadow-sm)]">
            AZ
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">
            AZHAGU INDUSTRIES
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Cart Rental &amp; Rent Management System
          </p>
        </div>

        {/* Login Card */}
        <div className="login-animate rounded-[var(--radius-lg)] border border-[#E2E8F0] bg-white p-6 shadow-[var(--shadow-sm)]">
          <h2 className="text-base font-semibold text-[#0F172A]">Sign in to your account</h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Enter your office credentials or use a demo role below.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <Input
                  id="username"
                  placeholder="admin or worker"
                  className="pl-9"
                  autoComplete="username"
                  {...register('username')}
                />
              </div>
              {errors.username && (
                <p className="text-xs text-[#B91C1C]">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  className="pl-9"
                  autoComplete="current-password"
                  {...register('password')}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-[#B91C1C]">{errors.password.message}</p>
              )}
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-[var(--radius-sm)] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
              >
                {serverError}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting || demoLoading !== null}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          {/* Demo Role Logins */}
          <div className="mt-6 border-t border-[#E2E8F0] pt-5">
            <p className="mb-2.5 text-xs font-medium text-[#475569]">Quick Demo Logins</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDemoLogin('admin')}
                disabled={isSubmitting || demoLoading !== null}
                className="justify-start gap-2"
              >
                <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                <span>{demoLoading === 'admin' ? 'Signing in...' : 'Demo Admin'}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDemoLogin('worker')}
                disabled={isSubmitting || demoLoading !== null}
                className="justify-start gap-2"
              >
                <UserIcon className="h-4 w-4 text-[#475569]" />
                <span>{demoLoading === 'worker' ? 'Signing in...' : 'Demo Worker'}</span>
              </Button>
            </div>
            <p className="mt-2.5 text-[11px] text-[#64748B]">
              Credentials: <code className="text-[#0F172A]">admin / admin123</code> or{' '}
              <code className="text-[#0F172A]">worker / worker123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
