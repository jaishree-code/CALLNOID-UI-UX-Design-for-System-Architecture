import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Cpu,
  Database,
  FileCheck2,
  FolderSearch,
  LayoutDashboard,
  LogOut,
  MailPlus,
  Menu,
  MessageSquare,
  Search,
  UploadCloud,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { PageId } from '../types/portal';
import { BrandMark } from './BrandMark';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

const PAGE_TITLES: Record<PageId, string> = {
  'admin-dashboard': 'Admin Dashboard',
  'employee-manage': 'Employee Add / Edit',
  'generate-email': 'Generate Email ID',
  'employee-dashboard': 'Employee Dashboard',
  'team-chat': 'Team Chat',
  'file-upload': 'File Upload',
  'data-upload': 'Data Upload',
  'search-file': 'Search File',
  'check-report': 'Check Report',
  'product-analysis': 'Check Product Analysis',
  'hardware-monitoring': 'Bike Hardware / Sensors',
};

export function PortalLayout({ children }: { children: ReactNode }) {
  const {
    user,
    activePage,
    setActivePage,
    logout,
    setSearchOpen,
    channels,
    reports,
    sensors,
    resetDemoToast,
  } = usePortal();

  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadChat = channels.reduce((sum, ch) => sum + ch.unread, 0);
  const flaggedReports = reports.filter((r) => r.status === 'Flagged').length;
  const offlineSensors = sensors.filter((s) => s.status !== 'Connected').length;

  const adminItems: NavItem[] = [
    { id: 'admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { id: 'employee-manage', label: 'Employee Add / Edit', icon: UserPlus },
    { id: 'generate-email', label: 'Generate Email ID', icon: MailPlus },
  ];

  const employeeItems: NavItem[] = [
    { id: 'employee-dashboard', label: 'Employee Dashboard', icon: Users },
    { id: 'team-chat', label: 'Team Chat', icon: MessageSquare, badge: unreadChat || undefined },
    { id: 'file-upload', label: 'File Upload', icon: UploadCloud },
    { id: 'data-upload', label: 'Data Upload', icon: Database },
    { id: 'search-file', label: 'Search File', icon: FolderSearch },
    { id: 'check-report', label: 'Check Report', icon: FileCheck2, badge: flaggedReports || undefined },
    { id: 'product-analysis', label: 'Check Product Analysis', icon: BarChart3 },
  ];

  const hardwareItems: NavItem[] = [
    { id: 'hardware-monitoring', label: 'Bike Hardware / Sensors', icon: Cpu, badge: offlineSensors || undefined },
  ];

  const navigate = (page: PageId) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  const renderGroup = (title: string, items: NavItem[]) => (
    <div className="space-y-1">
      <div className="px-3 pb-1 text-[11px] font-medium text-[#6C7670]">{title}</div>
      {items.map((item) => {
        const Icon = item.icon;
        const active = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#22C55E]/12 text-[#4ADE80]'
                : 'text-[#A6B0AA] hover:text-[#F2F4F3] hover:bg-[#191E1B]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && (
              <span
                className={`font-mono text-[11px] tabular-nums shrink-0 ${
                  active ? 'text-[#4ADE80]' : 'text-[#9CA6A0]'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#101312] border-r border-[#232A26]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#232A26] shrink-0">
        <BrandMark />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-[#9CA6A0] hover:text-[#F2F4F3] hover:bg-[#1B201D]"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Portal Navigation">
        {user?.role === 'admin' && renderGroup('Admin Pages', adminItems)}
        {renderGroup(user?.role === 'admin' ? 'Employee Pages' : 'Workspace', employeeItems)}
        {renderGroup('Hardware Integration', hardwareItems)}
      </nav>

      <div className="p-4 border-t border-[#232A26] shrink-0">
        <div className="flex items-center gap-3 min-w-0 mb-3">
          <div className="w-9 h-9 rounded-lg bg-[#1B201D] border border-[#2B332E] flex items-center justify-center font-display text-[13px] font-semibold text-[#F2F4F3] shrink-0">
            {user?.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-[#F2F4F3] truncate">{user?.name}</div>
            <div className="text-[11px] text-[#6C7670] truncate">
              {user?.role === 'admin' ? 'Admin' : 'Employee'} · {user?.email}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full h-9 flex items-center justify-center gap-2 rounded-lg border border-[#262E29] bg-[#151917] text-[12px] font-medium text-[#C8D0CB] hover:bg-[#1D2320] hover:text-[#F2F4F3] transition-colors whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0D0C] text-[#F2F4F3] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[256px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-[272px] max-w-[85vw] h-full relative z-10">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/65"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-[#0B0D0C]/92 backdrop-blur-md border-b border-[#232A26] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#9CA6A0] hover:text-[#F2F4F3] hover:bg-[#151917]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[13px] min-w-0">
              <span className="hidden sm:inline text-[#6C7670] whitespace-nowrap">
                {user?.role === 'admin' ? 'Admin' : 'Employee'}
              </span>
              <span className="hidden sm:inline text-[#3F4A44]" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-[15px] font-semibold text-[#F2F4F3] truncate">
                {PAGE_TITLES[activePage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="h-9 px-3 rounded-lg bg-[#151917] border border-[#232A26] hover:border-[#323C36] text-[13px] text-[#8C9690] hover:text-[#F2F4F3] flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0"
              aria-label="Open global search"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Search portal</span>
              <span className="hidden md:inline font-mono text-[11px] text-[#6C7670] pl-1">⌘K</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>
      </div>

      {/* Feedback Toast */}
      {resetDemoToast && (
        <div
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg bg-[#18201C] border border-[#2D3E35] text-[13px] text-[#F2F4F3] shadow-xl max-w-sm"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
          <span>{resetDemoToast}</span>
        </div>
      )}
    </div>
  );
}
