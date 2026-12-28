import { useMemo, useState } from 'react';
import { ArrowRight, RefreshCw, Search, X } from 'lucide-react';
import { StatusText } from '../components/StatusText';
import { usePortal } from '../context/PortalContext';
import type { CheckReport, ReportStatus } from '../types/portal';

const STATUS_TABS: ('All' | ReportStatus)[] = ['All', 'Passed', 'Flagged', 'In Review', 'Pending Sync'];

export function CheckReportPage() {
  const {
    reports,
    selectedReportId,
    setSelectedReportId,
    updateReportStatus,
    triggerPipelineSync,
    setActivePage,
  } = usePortal();

  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');
  const [query, setQuery] = useState('');
  const [reviewerNote, setReviewerNote] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.reportCode.toLowerCase().includes(q) ||
        r.bikeUnit.toLowerCase().includes(q) ||
        r.subsystem.toLowerCase().includes(q) ||
        r.batchCode.toLowerCase().includes(q)
      );
    });
  }, [query, reports, statusFilter]);

  const activeReport: CheckReport | undefined = reports.find((r) => r.id === selectedReportId) ?? filtered[0];

  const counts = useMemo(() => {
    return {
      total: reports.length,
      passed: reports.filter((r) => r.status === 'Passed').length,
      flagged: reports.filter((r) => r.status === 'Flagged').length,
      review: reports.filter((r) => r.status === 'In Review' || r.status === 'Pending Sync').length,
    };
  }, [reports]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">Check Report</h2>
          <p className="mt-1 text-[14px] text-[#9CA6A0]">
            Automated validation reports fed by Server Data Pipeline and structured Data Upload entries.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={triggerPipelineSync}
            className="h-9 px-3.5 rounded-lg border border-[#2B332E] bg-[#151917] hover:bg-[#1C221F] text-[13px] font-medium text-[#E3E8E5] flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Pipeline</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('product-analysis')}
            className="h-9 px-3.5 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>Open Product Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Total Reports</div>
          <div className="mt-1.5 font-mono text-[24px] font-semibold text-[#F2F4F3] tabular-nums">{counts.total}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Passed</div>
          <div className="mt-1.5 font-mono text-[24px] font-semibold text-[#4ADE80] tabular-nums">{counts.passed}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Flagged</div>
          <div className="mt-1.5 font-mono text-[24px] font-semibold text-[#F06B6B] tabular-nums">{counts.flagged}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26]">
          <div className="text-[12px] text-[#8C9690]">Pending / In Review</div>
          <div className="mt-1.5 font-mono text-[24px] font-semibold text-[#E5A232] tabular-nums">{counts.review}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6C7670] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search report code, bike unit, subsystem..."
            className="w-full h-10 pl-10 pr-3 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#151917] border border-[#232A26]">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab ? 'bg-[#232A26] text-[#F2F4F3]' : 'text-[#8C9690] hover:text-[#F2F4F3]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Split View: Table + Report Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#232A26] text-[11px] font-medium text-[#6C7670]">
                  <th className="py-3 px-5">Report</th>
                  <th className="py-3 px-4">Bike Unit</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2421] text-[13px]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 px-5 text-center text-[#6C7670]">
                      No reports match the current filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((rpt) => (
                    <tr
                      key={rpt.id}
                      onClick={() => {
                        setSelectedReportId(rpt.id);
                        setReviewerNote('');
                      }}
                      className={`cursor-pointer transition-colors ${
                        activeReport?.id === rpt.id ? 'bg-[#1D2621]' : 'hover:bg-[#191F1C]'
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-[#F2F4F3]">{rpt.title}</div>
                        <div className="font-mono text-[11px] text-[#6C7670] tabular-nums mt-0.5">
                          {rpt.reportCode} · {rpt.subsystem} · {rpt.batchCode}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[12px] text-[#A6B0AA] whitespace-nowrap">{rpt.bikeUnit}</td>
                      <td className="py-3.5 px-4 text-[12px] text-[#8C9690] whitespace-nowrap">{rpt.source}</td>
                      <td className="py-3.5 px-5 text-right">
                        <StatusText status={rpt.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Inspector Drawer */}
        {activeReport && (
          <aside className="xl:col-span-5 rounded-xl bg-[#151917] border border-[#2B332E] p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] text-[#6C7670] tabular-nums">
                  {activeReport.reportCode} · {activeReport.bikeUnit} · {activeReport.batchCode}
                </div>
                <h3 className="mt-1 font-display text-[16px] font-semibold text-[#F2F4F3] leading-snug">
                  {activeReport.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReportId(null)}
                className="p-1.5 rounded-md text-[#6C7670] hover:text-[#F2F4F3] hover:bg-[#232A26] xl:hidden"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between py-2.5 border-y border-[#232A26] text-[13px]">
              <StatusText status={activeReport.status} />
              <span className="text-[12px] text-[#6C7670] tabular-nums">Updated {activeReport.updatedAt}</span>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-medium text-[#6C7670]">Measured Values vs. Specification</div>
              <div className="divide-y divide-[#202723] rounded-lg border border-[#232A26] bg-[#101312]">
                {activeReport.metrics.map((m) => (
                  <div key={m.label} className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[12px]">
                    <span className="text-[#A6B0AA]">{m.label}</span>
                    <div className="text-right font-mono tabular-nums">
                      <span className={m.inSpec ? 'text-[#F2F4F3] font-medium' : 'text-[#F06B6B] font-semibold'}>
                        {m.measured}
                      </span>
                      <span className="text-[#6C7670] ml-2">({m.threshold})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#6C7670] mb-1">Summary Note</div>
              <p className="text-[13px] text-[#CFD6D2] leading-relaxed">{activeReport.summaryNote}</p>
              <div className="mt-1.5 text-[11px] text-[#6C7670]">Reviewer: {activeReport.reviewer}</div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#232A26]">
              <label className="block text-[12px] font-medium text-[#A6B0AA]">Add Review Note (optional)</label>
              <textarea
                rows={2}
                value={reviewerNote}
                onChange={(e) => setReviewerNote(e.target.value)}
                placeholder="Update inspection findings before changing status..."
                className="w-full p-2.5 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
              />
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateReportStatus(activeReport.id, 'Passed', reviewerNote);
                    setReviewerNote('');
                  }}
                  className="h-9 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[12px] font-semibold transition-colors"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateReportStatus(activeReport.id, 'In Review', reviewerNote);
                    setReviewerNote('');
                  }}
                  className="h-9 rounded-lg border border-[#3B3420] bg-[#1F1C13] hover:bg-[#292418] text-[#E5A232] text-[12px] font-medium transition-colors"
                >
                  Review
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateReportStatus(activeReport.id, 'Flagged', reviewerNote);
                    setReviewerNote('');
                  }}
                  className="h-9 rounded-lg border border-[#4D2626] bg-[#241515] hover:bg-[#301B1B] text-[#F06B6B] text-[12px] font-medium transition-colors"
                >
                  Flag
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
