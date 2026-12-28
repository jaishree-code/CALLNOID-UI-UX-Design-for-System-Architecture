import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import {
  BATCH_CODES,
  BATCH_PASS_TREND_DATA,
  SUBSYSTEM_DISTRIBUTION_DATA,
  THERMAL_DRIFT_DATA,
  TORQUE_CURVE_DATA,
} from '../data/seedData';

export function CheckProductAnalysisPage() {
  const { reports, submissions, notify } = usePortal();

  const [batchFilter, setBatchFilter] = useState<'All' | string>('All');
  const [subsystemFilter, setSubsystemFilter] = useState<'All' | string>('All');

  const torqueKey =
    batchFilter === 'BCH-2026-Q4A' ? 'q4a' : batchFilter === 'BCH-2026-Q4B' ? 'q4b' : batchFilter === 'BCH-2026-Q3C' ? 'q3c' : 'q4a';

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (batchFilter !== 'All' && r.batchCode !== batchFilter) return false;
      if (subsystemFilter !== 'All' && r.subsystem !== subsystemFilter) return false;
      return true;
    });
  }, [batchFilter, reports, subsystemFilter]);

  const subsystemBars = useMemo(() => {
    if (subsystemFilter === 'All') return SUBSYSTEM_DISTRIBUTION_DATA;
    return SUBSYSTEM_DISTRIBUTION_DATA.filter((d) => d.subsystem === subsystemFilter);
  }, [subsystemFilter]);

  const passRate = useMemo(() => {
    if (!filteredReports.length) return 95.4;
    const passed = filteredReports.filter((r) => r.status === 'Passed').length;
    return Number(((passed / filteredReports.length) * 100).toFixed(1));
  }, [filteredReports]);

  const avgTorque = useMemo(() => {
    const vals = submissions.filter((s) => batchFilter === 'All' || s.batchCode === batchFilter).map((s) => s.peakTorqueNm);
    if (!vals.length) return 98.5;
    return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
  }, [batchFilter, submissions]);

  const avgCellTemp = useMemo(() => {
    const vals = submissions.filter((s) => batchFilter === 'All' || s.batchCode === batchFilter).map((s) => s.cellMaxTempC);
    if (!vals.length) return 42.1;
    return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
  }, [batchFilter, submissions]);

  const handleExportCsv = () => {
    const header = 'ReportCode,Title,BikeUnit,BatchCode,Subsystem,Status,Source,UpdatedAt\n';
    const rows = filteredReports
      .map((r) => `"${r.reportCode}","${r.title}","${r.bikeUnit}","${r.batchCode}","${r.subsystem}","${r.status}","${r.source}","${r.updatedAt}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `callnoid-product-analysis-${batchFilter.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Exported Product Analysis summary CSV.');
  };

  const tooltipStyle = {
    backgroundColor: '#151917',
    border: '1px solid #2C3530',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#F2F4F3',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">
            Check Product Analysis
          </h2>
          <p className="mt-1 text-[14px] text-[#9CA6A0]">
            Cross-batch performance analytics aggregated from Check Report outcomes and Server Data Pipeline feeds.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="h-9 px-3.5 rounded-lg border border-[#2B332E] bg-[#151917] hover:bg-[#1C221F] text-[13px] font-medium text-[#E3E8E5] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-[#151917] border border-[#232A26] font-mono text-[12px] text-[#E3E8E5] focus:outline-none focus:border-[#22C55E]"
          aria-label="Filter by batch code"
        >
          <option value="All">All Batches</option>
          {BATCH_CODES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          value={subsystemFilter}
          onChange={(e) => setSubsystemFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-[#151917] border border-[#232A26] text-[12px] text-[#E3E8E5] focus:outline-none focus:border-[#22C55E]"
          aria-label="Filter by subsystem"
        >
          <option value="All">All Subsystems</option>
          {SUBSYSTEM_DISTRIBUTION_DATA.map((d) => (
            <option key={d.subsystem} value={d.subsystem}>
              {d.subsystem}
            </option>
          ))}
        </select>

        <span className="text-[12px] text-[#6C7670] tabular-nums">
          {filteredReports.length} reports included in current slice
        </span>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Filtered Pass Rate</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#4ADE80] tabular-nums leading-none">
            {passRate}%
          </div>
          <div className="mt-2 text-[12px] text-[#6C7670]">+7.2 pts since July baseline</div>
        </div>
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Average Peak Torque</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {avgTorque} <span className="text-[14px] font-normal text-[#6C7670]">Nm</span>
          </div>
          <div className="mt-2 text-[12px] text-[#6C7670]">Spec floor: 92.0 Nm</div>
        </div>
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Mean Max Cell Temp</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            {avgCellTemp} <span className="text-[14px] font-normal text-[#6C7670]">°C</span>
          </div>
          <div className="mt-2 text-[12px] text-[#6C7670]">Thermal ceiling: 46.0 °C</div>
        </div>
        <div className="p-5 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Regen Recovery Avg</div>
          <div className="mt-2 font-mono text-[26px] font-semibold text-[#F2F4F3] tabular-nums leading-none">
            88.7 <span className="text-[14px] font-normal text-[#6C7670]">%</span>
          </div>
          <div className="mt-2 text-[12px] text-[#6C7670]">Firmware 3.4.2 target ≥ 85%</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Torque Envelope */}
        <section className="xl:col-span-7 rounded-xl bg-[#151917] border border-[#232A26] p-5">
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">
              Torque Output Curve (Nm vs. Motor RPM)
            </h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5">
              Measured batch performance compared against nominal design envelope
            </p>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TORQUE_CURVE_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="torqueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222925" vertical={false} />
                <XAxis dataKey="rpm" tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey={torqueKey} name="Selected Batch" stroke="#22C55E" strokeWidth={2} fill="url(#torqueGrad)" />
                <Line type="monotone" dataKey="nominal" name="Nominal Target" stroke="#6C7670" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Pass Rate Trend */}
        <section className="xl:col-span-5 rounded-xl bg-[#151917] border border-[#232A26] p-5">
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Monthly Batch Pass Rate (%)</h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5">Six-month QA progression across production runs</p>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={BATCH_PASS_TREND_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222925" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[84, 100]} tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="passRate" name="Pass Rate %" stroke="#22C55E" strokeWidth={2.2} dot={{ fill: '#22C55E', r: 3.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Subsystem Distribution */}
        <section className="xl:col-span-6 rounded-xl bg-[#151917] border border-[#232A26] p-5">
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Inspection Outcomes by Subsystem</h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5">Passed, in-review, and flagged test counts</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subsystemBars} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222925" vertical={false} />
                <XAxis dataKey="subsystem" tick={{ fill: '#7D8781', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="passed" name="Passed" fill="#22C55E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="review" name="In Review" fill="#E5A232" radius={[4, 4, 0, 0]} />
                <Bar dataKey="flagged" name="Flagged" fill="#E05252" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Thermal & Voltage Drift */}
        <section className="xl:col-span-6 rounded-xl bg-[#151917] border border-[#232A26] p-5">
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Thermal & Pack Voltage Drift</h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5">Cell temperature (°C) vs. pack voltage (V) across endurance cycles</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={THERMAL_DRIFT_DATA} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222925" vertical={false} />
                <XAxis dataKey="cycle" tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[68, 76]} tick={{ fill: '#7D8781', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar yAxisId="left" dataKey="tempC" name="Cell Temp (°C)" fill="#2D4A3A" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="voltageV" name="Pack Voltage (V)" stroke="#E5A232" strokeWidth={2} dot={{ r: 3, fill: '#E5A232' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Report Summaries */}
      <section className="rounded-xl bg-[#151917] border border-[#232A26] p-6">
        <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3] mb-4">Executive Report Summaries</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[13px] leading-relaxed">
          <div className="space-y-1.5">
            <div className="font-medium text-[#F2F4F3]">Powertrain Envelope Gain</div>
            <p className="text-[#8C9690]">
              Batch BCH-2026-Q4B sustains 4–6 Nm higher torque between 3,500 and 6,500 RPM compared to Q3C with zero thermal derating under ambient loads below 32°C.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="font-medium text-[#F2F4F3]">Braking Subsystem Watchpoint</div>
            <p className="text-[#8C9690]">
              Four braking flags in Q4 stem from rear line pressure transients on CND-EV4-114. Recommended action: inspect caliper bleed tolerance prior to track release.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="font-medium text-[#F2F4F3]">Telemetry Pipeline Reliability</div>
            <p className="text-[#8C9690]">
              CAN-FD packet capture stability rose to 99.92% after upgrading wheel-hub braided shielding, improving real-time validation coverage across five bikes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
