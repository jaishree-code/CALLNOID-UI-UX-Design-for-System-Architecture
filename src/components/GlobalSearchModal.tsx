import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  FileText,
  FolderSearch,
  Search,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { PageId } from '../types/portal';

interface SearchResult {
  id: string;
  group: 'Employees' | 'Files' | 'Reports' | 'Hardware Sensors';
  title: string;
  subtitle: string;
  page: PageId;
  onSelect?: () => void;
}

export function GlobalSearchModal() {
  const {
    user,
    searchOpen,
    setSearchOpen,
    setActivePage,
    setSelectedFileId,
    setSelectedReportId,
    employees,
    files,
    reports,
    sensors,
  } = usePortal();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResult[] = [];

    if (user?.role === 'admin') {
      employees.forEach((emp) => {
        if (!q || emp.fullName.toLowerCase().includes(q) || emp.email.toLowerCase().includes(q) || emp.department.toLowerCase().includes(q) || emp.employeeCode.toLowerCase().includes(q)) {
          list.push({
            id: `sr-emp-${emp.id}`,
            group: 'Employees',
            title: emp.fullName,
            subtitle: `${emp.employeeCode} · ${emp.title} · ${emp.email}`,
            page: 'employee-manage',
          });
        }
      });
    }

    files.forEach((file) => {
      if (!q || file.name.toLowerCase().includes(q) || file.category.toLowerCase().includes(q) || (file.bikeUnit ?? '').toLowerCase().includes(q)) {
        list.push({
          id: `sr-file-${file.id}`,
          group: 'Files',
          title: file.name,
          subtitle: `${file.category} · ${file.sizeLabel} · ${file.uploadedBy}`,
          page: 'search-file',
          onSelect: () => setSelectedFileId(file.id),
        });
      }
    });

    reports.forEach((rpt) => {
      if (!q || rpt.title.toLowerCase().includes(q) || rpt.reportCode.toLowerCase().includes(q) || rpt.bikeUnit.toLowerCase().includes(q) || rpt.status.toLowerCase().includes(q)) {
        list.push({
          id: `sr-rpt-${rpt.id}`,
          group: 'Reports',
          title: `${rpt.reportCode} · ${rpt.title}`,
          subtitle: `${rpt.bikeUnit} · ${rpt.subsystem} · ${rpt.status}`,
          page: 'check-report',
          onSelect: () => setSelectedReportId(rpt.id),
        });
      }
    });

    sensors.forEach((sen) => {
      if (!q || sen.name.toLowerCase().includes(q) || sen.bikeUnit.toLowerCase().includes(q) || sen.busProtocol.toLowerCase().includes(q)) {
        list.push({
          id: `sr-sen-${sen.id}`,
          group: 'Hardware Sensors',
          title: sen.name,
          subtitle: `${sen.bikeUnit} · ${sen.busProtocol} · ${sen.status}`,
          page: 'hardware-monitoring',
        });
      }
    });

    return q ? list.slice(0, 14) : list.slice(0, 10);
  }, [employees, files, query, reports, sensors, setSelectedFileId, setSelectedReportId, user?.role]);

  if (!searchOpen) return null;

  const grouped: Record<SearchResult['group'], SearchResult[]> = {
    Employees: [],
    Files: [],
    Reports: [],
    'Hardware Sensors': [],
  };
  results.forEach((r) => grouped[r.group].push(r));

  const iconForGroup = (group: SearchResult['group']) => {
    if (group === 'Employees') return <Users className="w-4 h-4 text-[#9CA6A0]" />;
    if (group === 'Files') return <FolderSearch className="w-4 h-4 text-[#9CA6A0]" />;
    if (group === 'Reports') return <FileText className="w-4 h-4 text-[#9CA6A0]" />;
    return <Cpu className="w-4 h-4 text-[#9CA6A0]" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-[2px] pt-[10vh] px-4"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global Portal Search"
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-[#151917] border border-[#2A322E] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#232A26]">
          <Search className="w-4 h-4 text-[#6C7670] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employees, files, bike units, reports, or sensors..."
            className="w-full bg-transparent text-[14px] text-[#F2F4F3] placeholder-[#6C7670] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1 rounded-md text-[#6C7670] hover:text-[#F2F4F3] hover:bg-[#212724] transition-colors"
            aria-label="Close global search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto py-2">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <Activity className="w-6 h-6 text-[#6C7670] mx-auto mb-2" />
              <p className="text-[14px] text-[#F2F4F3]">No matching portal records</p>
              <p className="text-[12px] text-[#6C7670] mt-1">Try searching by bike unit (CND-EV4-101), file extension, or report code.</p>
            </div>
          ) : (
            (Object.keys(grouped) as SearchResult['group'][]).map((group) => {
              const items = grouped[group];
              if (!items.length) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-4 py-1.5 text-[11px] font-medium text-[#6C7670]">{group}</div>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.onSelect?.();
                        setActivePage(item.page);
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#1E2421] transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0">{iconForGroup(group)}</div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[#F2F4F3] truncate">{item.title}</div>
                          <div className="text-[12px] text-[#6C7670] truncate tabular-nums">{item.subtitle}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#6C7670] group-hover:text-[#22C55E] shrink-0 transition-colors" />
                    </button>
                  ))}
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[#232A26] bg-[#101312] flex items-center justify-between text-[11px] text-[#6C7670]">
          <span>CALLNOID.com Global Search</span>
          <span className="font-mono">Esc to close</span>
        </div>
      </div>
    </div>
  );
}
