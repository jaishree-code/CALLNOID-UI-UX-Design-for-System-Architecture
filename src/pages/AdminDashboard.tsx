import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  MailPlus,
  Search,
  UserPlus,
} from 'lucide-react';
import { StatusText } from '../components/StatusText';
import { usePortal } from '../context/PortalContext';

export function AdminDashboard() {
  const {
    user,
    employees,
    files,
    reports,
    sensors,
    activities,
    pipelineStages,
    totalPacketsIngested,
    lastSyncedAt,
    setActivePage,
  } = usePortal();

  const [searchQuery, setSearchQuery] = useState('');

  const activeEmployees = employees.filter((e) => e.status === 'Active').length;
  const connectedSensors = sensors.filter((s) => s.status === 'Connected').length;
  const openReports = reports.filter((r) => r.status === 'Flagged' || r.status === 'In Review' || r.status === 'Pending Sync').length;
  const flaggedCount = reports.filter((r) => r.status === 'Flagged').length;

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return employees.slice(0, 6);
    return employees.filter(
      (e) =>
        e.fullName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.employeeCode.toLowerCase().includes(q)
    );
  }, [employees, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">
            Welcome back, {user?.name.split(' ')[0]}
          </h2>
          <p className="mt-1 text-[14px] text-[#9CA6A0]">
            Organization overview, employee provisioning, and live bike telemetry status.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('generate-email')}
            className="h-9 px-3.5 rounded-lg border border-[#2B332E] bg-[#151917] hover:bg-[#1C221F] text-[13px] font-medium text-[#E3E8E5] flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <MailPlus className="w-4 h-4 shrink-0" />
            <span>Generate Email ID</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('employee-manage')}
            className="h-9 px-3.5 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Add / Edit Employee</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Total Employees</div>
          <div className="mt-2 font-mono text-[28px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {employees.length}
          </div>
          <div className="mt-2.5 text-[12px] text-[#6C7670] tabular-nums">
            {activeEmployees} active · {employees.length - activeEmployees} away
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Connected Sensors</div>
          <div className="mt-2 font-mono text-[28px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {connectedSensors}
            <span className="text-[16px] font-normal text-[#6C7670]">/{sensors.length}</span>
          </div>
          <div className="mt-2.5 text-[12px] text-[#6C7670] tabular-nums">
            {totalPacketsIngested.toLocaleString()} packets ingested
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Reports Needing Action</div>
          <div className="mt-2 font-mono text-[28px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {openReports}
          </div>
          <div className="mt-2.5 text-[12px] text-[#F06B6B] tabular-nums">
            {flaggedCount} flagged above threshold
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Repository Files</div>
          <div className="mt-2 font-mono text-[28px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {files.length}
          </div>
          <div className="mt-2.5 text-[12px] text-[#6C7670] tabular-nums">
            Last sync at {lastSyncedAt}
          </div>
        </div>
      </div>

      {/* Main Split: Employee Directory Preview + Recent Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232A26] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Employee Directory</h3>
              <p className="text-[12px] text-[#6C7670] mt-0.5">Quick search across active engineering and operations personnel</p>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6C7670] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search employees..."
                  className="h-9 w-48 sm:w-56 pl-8 pr-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
                />
              </div>
              <button
                type="button"
                onClick={() => setActivePage('employee-manage')}
                className="h-9 px-3 rounded-lg text-[12px] font-medium text-[#4ADE80] hover:bg-[#1E2521] transition-colors whitespace-nowrap"
              >
                Manage all
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#232A26] text-[11px] font-medium text-[#6C7670]">
                  <th className="py-3 px-5">Code</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2421] text-[13px]">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-5 text-center text-[#6C7670]">
                      No employees match “{searchQuery}”.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => (
                    <tr
                      key={emp.id}
                      onClick={() => setActivePage('employee-manage')}
                      className="hover:bg-[#1A1F1C] cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-5 font-mono text-[12px] text-[#8C9690] tabular-nums whitespace-nowrap">
                        {emp.employeeCode}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#F2F4F3]">{emp.fullName}</div>
                        <div className="font-mono text-[11px] text-[#6C7670]">{emp.email}</div>
                      </td>
                      <td className="py-3 px-4 text-[#A6B0AA] whitespace-nowrap">{emp.department}</td>
                      <td className="py-3 px-4 text-[#A6B0AA] capitalize whitespace-nowrap">{emp.role}</td>
                      <td className="py-3 px-5 text-right">
                        <StatusText status={emp.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activities */}
        <section className="xl:col-span-4 rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232A26]">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Recent Activities</h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5">Latest personnel, data, and hardware actions</p>
          </div>
          <div className="divide-y divide-[#1E2421]">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="px-5 py-3.5">
                <div className="text-[13px] text-[#D7DDD9] leading-snug">
                  <span className="font-medium text-[#F2F4F3]">{act.actor}</span>{' '}
                  <span className="text-[#8C9690]">{act.action}</span>{' '}
                  <span className="text-[#D7DDD9]">{act.target}</span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-[#6C7670] tabular-nums">
                  <span>{act.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{act.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Hardware & Pipeline Quick Summary */}
      <section className="rounded-xl bg-[#151917] border border-[#232A26] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-[#22C55E] shrink-0" />
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Server Data Pipeline</h3>
              <p className="text-[12px] text-[#6C7670]">Auto-fetched sensor stream feeding Check Report and Product Analysis</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('hardware-monitoring')}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4ADE80] hover:text-[#6EE79A] transition-colors whitespace-nowrap"
          >
            <span>Open hardware monitor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {pipelineStages.map((stage, i) => (
            <div key={stage.id} className="py-3 px-3.5 rounded-lg bg-[#101312] border border-[#202723]">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#6C7670] font-mono tabular-nums">
                <span>0{i + 1}</span>
                <span>{stage.latencyMs} ms</span>
              </div>
              <div className="mt-1.5 text-[13px] font-medium text-[#F2F4F3] leading-snug">{stage.name}</div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <StatusText status={stage.status} />
                <span className="font-mono text-[11px] text-[#8C9690] tabular-nums">{stage.throughputPerMin}/m</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
