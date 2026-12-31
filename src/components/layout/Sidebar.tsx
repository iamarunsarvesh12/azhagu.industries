import { NavLink } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Home,
  PieChart,
  Settings,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/app/auth-context';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  to: string;
  icon: typeof Home;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, adminOnly: true },
  { label: 'Carts', to: '/carts', icon: ShoppingCart, adminOnly: true },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Payments', to: '/payments', icon: CreditCard },
  { label: 'Reports', to: '/reports', icon: PieChart, adminOnly: true },
  { label: 'Settings', to: '/settings', icon: Settings, adminOnly: true },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { isAdmin } = useAuth();
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E2E8F0]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[#2563EB] text-white font-bold text-sm shadow-[var(--shadow-xs)]">
            AZ
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-[#0F172A]">
                AZHAGU
              </p>
              <p className="truncate text-[11px] font-medium text-[#64748B]">
                Cart Management
              </p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-[var(--radius-sm)] p-1 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-[#EFF6FF] text-[#2563EB]'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]',
                  collapsed && 'justify-center px-2'
                )
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Desktop Collapse Toggle */}
      <div className="hidden border-t border-[#E2E8F0] p-3 lg:block">
        <button
          type="button"
          onClick={onToggleCollapse}
          className={cn(
            'flex w-full items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer',
            collapsed && 'justify-center px-2'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Collapse sidebar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200',
          collapsed ? 'w-[72px]' : 'w-[248px]'
        )}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[248px] max-w-[80vw] h-full shadow-[var(--shadow-md)]">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
