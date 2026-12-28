import { useMemo, useState } from 'react';
import { Download, FileText, LayoutGrid, List, Search, X } from 'lucide-react';
import { StatusText } from '../components/StatusText';
import { usePortal } from '../context/PortalContext';
import type { FileCategory, PortalFile } from '../types/portal';

const CATEGORIES: ('All' | FileCategory)[] = [
  'All',
  'Telemetry Log',
  'Firmware',
  'CAD / Spec',
  'QA Report',
  'Calibration',
];

export function SearchFilePage() {
  const { files, selectedFileId, setSelectedFileId, notify } = usePortal();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | FileCategory>('All');
  const [extFilter, setExtFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'size'>('newest');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const extensions = useMemo(() => ['All', ...Array.from(new Set(files.map((f) => f.extension)))], [files]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = files.filter((f) => {
      if (category !== 'All' && f.category !== category) return false;
      if (extFilter !== 'All' && f.extension !== extFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.uploadedBy.toLowerCase().includes(q) ||
        (f.bikeUnit ?? '').toLowerCase().includes(q) ||
        (f.batchCode ?? '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'name') return [...rows].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'size') return [...rows].sort((a, b) => b.sizeBytes - a.sizeBytes);
    return [...rows].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  }, [category, extFilter, files, query, sortBy]);

  const activeFile: PortalFile | undefined = files.find((f) => f.id === selectedFileId);

  const handleDownload = (file: PortalFile) => {
    const link = document.createElement('a');
    if (file.objectUrl) {
      link.href = file.objectUrl;
      link.download = file.name;
    } else {
      const content = JSON.stringify(
        {
          portal: 'CALLNOID.com',
          fileName: file.name,
          category: file.category,
          bikeUnit: file.bikeUnit,
          batchCode: file.batchCode,
          uploadedBy: file.uploadedBy,
          uploadedAt: file.uploadedAt,
          description: file.description,
        },
        null,
        2
      );
      const blob = new Blob([content], { type: 'application/json' });
      link.href = URL.createObjectURL(blob);
      link.download = `${file.name}.metadata.json`;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Download started for ${file.name}.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">Search File</h2>
        <p className="mt-1 text-[14px] text-[#9CA6A0]">
          Search across firmware builds, CAN logs, CAD specs, and QA sheets with instant metadata inspection.
        </p>
      </div>

      {/* Search & Controls */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6C7670] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search file name, bike unit (CND-EV4-108), batch, or uploader..."
              className="w-full h-10 pl-10 pr-3 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
            />
          </div>

          <select
            value={extFilter}
            onChange={(e) => setExtFilter(e.target.value)}
            className="h-10 px-3 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#E3E8E5] focus:outline-none focus:border-[#22C55E]"
            aria-label="Filter by extension"
          >
            {extensions.map((ext) => (
              <option key={ext} value={ext}>
                {ext === 'All' ? 'All Types' : ext}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'name' | 'size')}
            className="h-10 px-3 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#E3E8E5] focus:outline-none focus:border-[#22C55E]"
            aria-label="Sort files"
          >
            <option value="newest">Sort: Newest</option>
            <option value="name">Sort: Name</option>
            <option value="size">Sort: Size</option>
          </select>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#151917] border border-[#232A26] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-[#232A26] text-[#F2F4F3]' : 'text-[#8C9690]'}`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-[#232A26] text-[#F2F4F3]' : 'text-[#8C9690]'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#22C55E]/15 text-[#4ADE80] border border-[#22C55E]/35'
                  : 'bg-[#151917] text-[#9CA6A0] border border-[#232A26] hover:text-[#F2F4F3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results + Preview Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className={activeFile ? 'xl:col-span-8' : 'xl:col-span-12'}>
          {filtered.length === 0 ? (
            <div className="rounded-xl bg-[#151917] border border-[#232A26] p-12 text-center">
              <FileText className="w-7 h-7 text-[#4D5752] mx-auto mb-2" />
              <p className="text-[14px] text-[#F2F4F3]">No files match your search</p>
              <p className="text-[12px] text-[#6C7670] mt-1">Clear filters or upload a new file from File Upload.</p>
            </div>
          ) : viewMode === 'list' ? (
            <div className="rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#232A26] text-[11px] font-medium text-[#6C7670]">
                      <th className="py-3 px-5">File</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Bike Unit</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E2421] text-[13px]">
                    {filtered.map((f) => (
                      <tr
                        key={f.id}
                        onClick={() => setSelectedFileId(f.id)}
                        className={`cursor-pointer transition-colors ${
                          selectedFileId === f.id ? 'bg-[#1D2621]' : 'hover:bg-[#191F1C]'
                        }`}
                      >
                        <td className="py-3.5 px-5">
                          <div className="font-mono text-[12px] font-medium text-[#F2F4F3]">{f.name}</div>
                          <div className="text-[11px] text-[#6C7670]">{f.uploadedBy} · {f.uploadedAt}</div>
                        </td>
                        <td className="py-3.5 px-4 text-[#A6B0AA] whitespace-nowrap">{f.category}</td>
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#9CA6A0] whitespace-nowrap">{f.bikeUnit ?? '—'}</td>
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#9CA6A0] tabular-nums whitespace-nowrap">{f.sizeLabel}</td>
                        <td className="py-3.5 px-5 text-right">
                          <StatusText status={f.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFileId(f.id)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    selectedFileId === f.id
                      ? 'bg-[#1A241E] border-[#2C4738]'
                      : 'bg-[#151917] border-[#232A26] hover:bg-[#191F1C]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-[#6C7670] font-mono">
                    <span>{f.extension}</span>
                    <span className="tabular-nums">{f.sizeLabel}</span>
                  </div>
                  <div className="mt-2 font-mono text-[13px] font-medium text-[#F2F4F3] truncate">{f.name}</div>
                  <p className="mt-1.5 text-[12px] text-[#8C9690] line-clamp-2">{f.description}</p>
                  <div className="mt-3 pt-2.5 border-t border-[#232A26] flex items-center justify-between">
                    <span className="text-[11px] text-[#6C7670]">{f.category}</span>
                    <StatusText status={f.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {activeFile && (
          <aside className="xl:col-span-4 rounded-xl bg-[#151917] border border-[#2B332E] p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] text-[#6C7670] font-mono">{activeFile.extension} · {activeFile.sizeLabel}</div>
                <h3 className="mt-1 font-mono text-[14px] font-semibold text-[#F2F4F3] break-all">{activeFile.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFileId(null)}
                className="p-1.5 rounded-md text-[#6C7670] hover:text-[#F2F4F3] hover:bg-[#232A26]"
                aria-label="Close file preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-[13px] border-t border-[#232A26] pt-4">
              <div className="flex justify-between gap-3">
                <span className="text-[#6C7670]">Status</span>
                <StatusText status={activeFile.status} />
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6C7670]">Category</span>
                <span className="text-[#E3E8E5]">{activeFile.category}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6C7670]">Bike Unit</span>
                <span className="font-mono text-[#E3E8E5]">{activeFile.bikeUnit ?? '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6C7670]">Batch Code</span>
                <span className="font-mono text-[#E3E8E5]">{activeFile.batchCode ?? '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6C7670]">Uploaded By</span>
                <span className="text-[#E3E8E5]">{activeFile.uploadedBy}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6C7670]">Timestamp</span>
                <span className="font-mono text-[#9CA6A0] tabular-nums">{activeFile.uploadedAt}</span>
              </div>
            </div>

            <div className="border-t border-[#232A26] pt-4">
              <div className="text-[11px] text-[#6C7670] mb-1">Description</div>
              <p className="text-[13px] text-[#CFD6D2] leading-relaxed">{activeFile.description}</p>
            </div>

            <button
              type="button"
              onClick={() => handleDownload(activeFile)}
              className="w-full h-10 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download File</span>
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}
