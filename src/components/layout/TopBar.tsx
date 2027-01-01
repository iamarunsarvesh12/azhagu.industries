import { LogOut, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/app/auth-context';
import { GlobalSearch } from '@/components/common/GlobalSearch';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-[var(--radius-sm)] p-2 text-[#475569] hover:bg-[#F1F5F9] lg:hidden cursor-pointer"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <GlobalSearch />
      </div>

      {/* User & Logout */}
      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-[#0F172A] leading-tight">{user.name}</p>
              <p className="text-xs text-[#64748B]">@{user.username}</p>
            </div>
            <StatusBadge status={user.role === 'admin' ? 'Admin' : 'Worker'} />
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="gap-1.5"
          aria-label="Log out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
