import {
  ArrowRight,
  BarChart3,
  Cpu,
  Database,
  FileCheck2,
  FolderSearch,
  MessageSquare,
  UploadCloud,
} from 'lucide-react';
import { StatusText } from '../components/StatusText';
import { usePortal } from '../context/PortalContext';
import type { PageId } from '../types/portal';

const MODULES: {
  id: PageId;
  title: string;
  description: string;
  icon: typeof MessageSquare;
}[] = [
  {
    id: 'team-chat',
    title: 'Team Chat',
    description: 'Coordinate across engineering, sensor hardware, and QA channels.',
    icon: MessageSquare,
  },
  {
    id: 'file-upload',
    title: 'File Upload',
    description: 'Drag and drop firmware builds, telemetry logs, CAD specs, and QA PDFs.',
    icon: UploadCloud,
  },
  {
    id: 'data-upload',
    title: 'Data Upload',
    description: 'Submit structured test-bench readings directly into Check Report.',
    icon: Database,
  },
  {
    id: 'search-file',
    title: 'Search File',
    description: 'Filter, inspect metadata, and download files across the portal archive.',
    icon: FolderSearch,
  },
  {
    id: 'check-report',
    title: 'Check Report',
    description: 'Verify sensor thresholds, approve passing runs, and track flagged items.',
    icon: FileCheck2,
  },
  {
    id: 'product-analysis',
    title: 'Check Product Analysis',
    description: 'Explore torque curves, thermal drift, subsystem flags, and batch trends.',
    icon: BarChart3,
  },
];

export function EmployeeDashboard() {
  const {
    user,
    channels,
    files,
    reports,
    sensors,
    lastSyncedAt,
    setActivePage,
    setSelectedFileId,
    setSelectedReportId,
  } = usePortal();

  const unreadMessages = channels.reduce((sum, c) => sum + c.unread, 0);
  const flaggedReports = reports.filter((r) => r.status === 'Flagged').length;
  const connectedSensors = sensors.filter((s) => s.status === 'Connected').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">
            Employee Workspace
          </h2>
          <p className="mt-1 text-[14px] text-[#9CA6A0]">
            {user?.name} · {user?.title} · {user?.department}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('hardware-monitoring')}
          className="h-9 px-3.5 rounded-lg border border-[#2B332E] bg-[#151917] hover:bg-[#1C221F] text-[13px] font-medium text-[#E3E8E5] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Cpu className="w-4 h-4 text-[#22C55E]" />
          <span>Bike Hardware / Sensors</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Unread Team Messages</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {unreadMessages}
          </div>
          <div className="mt-2 text-[12px] text-[#6C7670]">Across {channels.length} channels & DMs</div>
        </div>
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Portal Files Available</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {files.length}
          </div>
          <div className="mt-2 text-[12px] text-[#6C7670]">Logs, firmware, CAD & specs</div>
        </div>
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Reports to Check</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {reports.length}
          </div>
          <div className="mt-2 text-[12px] text-[#F06B6B] tabular-nums">{flaggedReports} flagged for inspection</div>
        </div>
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Live Sensors Online</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#4ADE80] tabular-nums leading-none">
            {connectedSensors}/{sensors.length}
          </div>
          <div className="mt-2 text-[12px] text-[#6C7670] tabular-nums">Auto-fetched at {lastSyncedAt}</div>
        </div>
      </div>

      {/* Core Employee Modules Grid */}
      <section className="space-y-4">
        <h3 className="font-display text-[16px] font-semibold text-[#F2F4F3]">Employee Modules</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActivePage(mod.id)}
                className="group p-5 rounded-xl bg-[#151917] border border-[#232A26] hover:border-[#32423A] hover:bg-[#191E1B] text-left transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-lg bg-[#1B221E] border border-[#26302B] flex items-center justify-center text-[#22C55E]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="mt-4 font-display text-[15px] font-semibold text-[#F2F4F3]">{mod.title}</h4>
                  <p className="mt-1.5 text-[13px] text-[#8C9690] leading-relaxed">{mod.description}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#A6B0AA] group-hover:text-[#4ADE80] transition-colors">
                  <span>Open module</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Recent Reports + Recent Files */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232A26] flex items-center justify-between">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Latest Check Reports</h3>
            <button
              type="button"
              onClick={() => setActivePage('check-report')}
              className="text-[12px] font-medium text-[#4ADE80] hover:underline"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-[#1E2421]">
            {reports.slice(0, 4).map((rpt) => (
              <button
                key={rpt.id}
                type="button"
                onClick={() => {
                  setSelectedReportId(rpt.id);
                  setActivePage('check-report');
                }}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#191F1C] text-left transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#F2F4F3] truncate">{rpt.title}</div>
                  <div className="text-[11px] text-[#6C7670] font-mono tabular-nums mt-0.5">
                    {rpt.reportCode} · {rpt.bikeUnit} · {rpt.updatedAt}
                  </div>
                </div>
                <StatusText status={rpt.status} />
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232A26] flex items-center justify-between">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Recently Uploaded Files</h3>
            <button
              type="button"
              onClick={() => setActivePage('search-file')}
              className="text-[12px] font-medium text-[#4ADE80] hover:underline"
            >
              Search files
            </button>
          </div>
          <div className="divide-y divide-[#1E2421]">
            {files.slice(0, 4).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setSelectedFileId(f.id);
                  setActivePage('search-file');
                }}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#191F1C] text-left transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#F2F4F3] font-mono truncate">{f.name}</div>
                  <div className="text-[11px] text-[#6C7670] mt-0.5 tabular-nums">
                    {f.category} · {f.sizeLabel} · {f.uploadedBy}
                  </div>
                </div>
                <StatusText status={f.status} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
