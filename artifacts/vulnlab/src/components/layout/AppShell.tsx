import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  LayoutDashboard,
  Users,
  Upload,
  MessageSquare,
  Search,
  Shield,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Terminal,
} from 'lucide-react';
import { useGetMe } from '@workspace/api-client-react';
import { useLogout } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/users', label: 'User Directory', icon: Users, badge: 'IDOR' },
  { path: '/upload', label: 'File Upload', icon: Upload, badge: 'Ch.3' },
  { path: '/comments', label: 'Guestbook', icon: MessageSquare, badge: 'XSS' },
  { path: '/search', label: 'User Search', icon: Search, badge: 'XSS' },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: user } = useGetMe();
  const logout = useLogout();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        setLocation('/login');
      },
    });
  };

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-sidebar border-r border-sidebar-border w-56">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-sidebar-border">
        <div className="w-7 h-7 rounded bg-primary/10 border border-primary/30 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <div>
          <div className="text-sm font-bold tracking-widest text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>
            VULNLAB
          </div>
          <div className="text-[10px] text-muted-foreground tracking-wider" style={{ fontFamily: 'Space Mono, monospace' }}>
            v2.4.1-TRAINING
          </div>
        </div>
      </div>

      {/* User info */}
      {user && (
        <div className="px-3 py-3 border-b border-sidebar-border">
          <div className="flex items-center gap-2 px-2 py-2 rounded bg-sidebar-accent">
            <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center text-primary text-xs font-bold" style={{ fontFamily: 'Space Mono, monospace' }}>
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-sidebar-foreground truncate">{user.username}</div>
              <div className="text-[10px] text-muted-foreground truncate" style={{ fontFamily: 'Space Mono, monospace' }}>
                {user.role === 'admin' ? (
                  <span className="text-amber-400">ADMIN</span>
                ) : (
                  <span>uid:{user.id}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        <div className="px-2 mb-2">
          <span className="text-[10px] text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            Modules
          </span>
        </div>
        {NAV_ITEMS.map(({ path, label, icon: Icon, badge }) => {
          const active = location === path || (path !== '/dashboard' && location.startsWith(path));
          return (
            <Link
              key={path}
              href={path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-2 py-2 rounded text-xs transition-colors group ${
                active
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground border border-transparent'
              }`}
              data-testid={`nav-link-${label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
              <span className="flex-1 font-medium">{label}</span>
              {badge && (
                <span className={`text-[9px] px-1 py-0.5 rounded border font-mono tracking-wider ${
                  active ? 'bg-primary/10 text-primary border-primary/30' : 'bg-muted text-muted-foreground border-border'
                }`}>
                  {badge}
                </span>
              )}
              {active && <ChevronRight className="w-3 h-3 text-primary" />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-sidebar-border space-y-1">
        <Link
          href="/profile"
          className="flex items-center gap-2.5 px-2 py-2 rounded text-xs text-sidebar-foreground hover:bg-sidebar-accent transition-colors border border-transparent hover:border-border"
          data-testid="nav-link-profile"
        >
          <Users className="w-3.5 h-3.5 text-muted-foreground" />
          <span>My Profile</span>
        </Link>
        <button
          onClick={handleLogout}
          disabled={logout.isPending}
          className="w-full flex items-center gap-2.5 px-2 py-2 rounded text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors border border-transparent hover:border-destructive/20"
          data-testid="button-logout"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{logout.isPending ? 'Logging out...' : 'Log Out'}</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col h-full">
        <Sidebar />
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
          <button
            onClick={() => setMobileOpen(true)}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-mobile-menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold tracking-widest text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>
              VULNLAB
            </span>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
