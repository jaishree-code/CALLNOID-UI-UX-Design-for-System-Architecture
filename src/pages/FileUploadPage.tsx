import { useRef, useState, type DragEvent } from 'react';
import { CheckCircle2, FileText, Trash2, UploadCloud } from 'lucide-react';
import { StatusText } from '../components/StatusText';
import { formatBytes, usePortal } from '../context/PortalContext';
import { BATCH_CODES, BIKE_UNITS } from '../data/seedData';
import type { FileCategory } from '../types/portal';

const CATEGORIES: FileCategory[] = [
  'Telemetry Log',
  'Firmware',
  'CAD / Spec',
  'QA Report',
  'Calibration',
];

interface QueuedItem {
  id: string;
  name: string;
  sizeBytes: number;
  progress: number;
  done: boolean;
  file?: File;
}

export function FileUploadPage() {
  const { files, addFile, deleteFile, notify, setActivePage, setSelectedFileId } = usePortal();

  const [category, setCategory] = useState<FileCategory>('Telemetry Log');
  const [bikeUnit, setBikeUnit] = useState(BIKE_UNITS[0]);
  const [batchCode, setBatchCode] = useState(BATCH_CODES[0]);
  const [description, setDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [queue, setQueue] = useState<QueuedItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const enqueueFiles = (list: File[]) => {
    if (!list.length) return;
    const newItems: QueuedItem[] = list.map((f) => ({
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      sizeBytes: f.size,
      progress: 8,
      done: false,
      file: f,
    }));

    setQueue((prev) => [...newItems, ...prev]);

    newItems.forEach((item) => {
      let current = 8;
      const timer = window.setInterval(() => {
        current = Math.min(100, current + Math.round(18 + Math.random() * 26));
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, progress: current, done: current >= 100 } : q))
        );
        if (current >= 100) {
          window.clearInterval(timer);
          const objectUrl = item.file ? URL.createObjectURL(item.file) : undefined;
          addFile({
            name: item.name,
            category,
            sizeBytes: item.sizeBytes,
            description: description.trim() || `${category} uploaded for ${bikeUnit} (${batchCode}).`,
            bikeUnit,
            batchCode,
            objectUrl,
          });
          notify(`Uploaded ${item.name} to Search File repository.`);
        }
      }, 220);
    });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = Array.from(e.dataTransfer.files);
    enqueueFiles(dropped);
  };

  const simulateSampleUpload = () => {
    const sampleName = `${bikeUnit.toLowerCase()}-dyno-run-${new Date().toISOString().slice(11, 16).replace(':', '')}.csv`;
    const sampleBlob = new Blob(
      ['timestamp,rpm,torque_nm,battery_v,cell_temp_c,brake_bar\n10:00:00,5400,92.4,72.6,40.2,44.1\n10:00:02,6120,97.1,72.4,40.8,52.6\n'],
      { type: 'text/csv' }
    );
    const syntheticFile = new File([sampleBlob], sampleName, { type: 'text/csv' });
    enqueueFiles([syntheticFile]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">File Upload</h2>
        <p className="mt-1 text-[14px] text-[#9CA6A0]">
          Upload CAN logs, firmware binaries, calibration JSONs, and CAD drawings. Files appear immediately in Search File.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Dropzone & Metadata */}
        <section className="xl:col-span-7 rounded-xl bg-[#151917] border border-[#232A26] p-6 space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className={`rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors cursor-pointer ${
              dragActive
                ? 'border-[#22C55E] bg-[#22C55E]/8'
                : 'border-[#2F3833] bg-[#0F1211] hover:border-[#3E4C44]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  enqueueFiles(Array.from(e.target.files));
                  e.target.value = '';
                }
              }}
            />
            <UploadCloud className="w-8 h-8 text-[#22C55E] mx-auto" />
            <div className="mt-3 text-[15px] font-medium text-[#F2F4F3]">
              Drag and drop files here, or browse computer
            </div>
            <p className="mt-1 text-[12px] text-[#6C7670]">
              Supports CSV, BIN, PDF, STEP, XLSX, and JSON files up to 250 MB each
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FileCategory)}
                className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Bike Unit</label>
              <select
                value={bikeUnit}
                onChange={(e) => setBikeUnit(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] font-mono text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
              >
                {BIKE_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Batch Code</label>
              <select
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] font-mono text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
              >
                {BATCH_CODES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">File Details / Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize test conditions, firmware version, or sensor harness revision..."
              className="w-full p-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[12px] text-[#6C7670]">Files are indexed immediately into Search File</span>
            <button
              type="button"
              onClick={simulateSampleUpload}
              className="h-9 px-3.5 rounded-lg border border-[#2B332E] bg-[#101312] hover:bg-[#1D2320] text-[12px] font-medium text-[#E3E8E5] transition-colors whitespace-nowrap"
            >
              Upload sample telemetry CSV
            </button>
          </div>
        </section>

        {/* Active Upload Queue */}
        <section className="xl:col-span-5 rounded-xl bg-[#151917] border border-[#232A26] p-6">
          <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Upload Status Queue</h3>
          <p className="text-[12px] text-[#6C7670] mt-0.5">Live progress for files added during this session</p>

          {queue.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="w-6 h-6 text-[#4D5752] mx-auto mb-2" />
              <p className="text-[13px] text-[#8C9690]">No uploads in queue yet</p>
              <p className="text-[12px] text-[#6C7670] mt-1">Drop files on the left or upload a sample CSV.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {queue.map((item) => (
                <div key={item.id} className="p-3.5 rounded-lg bg-[#101312] border border-[#232A26]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[12px] text-[#F2F4F3] truncate">{item.name}</span>
                    {item.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                    ) : (
                      <span className="font-mono text-[11px] text-[#9CA6A0] tabular-nums shrink-0">{item.progress}%</span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-[#232A26] overflow-hidden">
                    <div
                      className="h-full bg-[#22C55E] transition-all duration-200"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6C7670] tabular-nums">
                    <span>{formatBytes(item.sizeBytes)}</span>
                    <span>{item.done ? 'Synced to repository' : 'Uploading...'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Uploads Table */}
      <section className="rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#232A26] flex items-center justify-between">
          <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Recent Uploaded Files</h3>
          <button
            type="button"
            onClick={() => setActivePage('search-file')}
            className="text-[12px] font-medium text-[#4ADE80] hover:underline"
          >
            Open Search File
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232A26] text-[11px] font-medium text-[#6C7670]">
                <th className="py-3 px-5">File Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Bike Unit</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2421] text-[13px]">
              {files.slice(0, 6).map((f) => (
                <tr key={f.id} className="hover:bg-[#191F1C] transition-colors">
                  <td className="py-3 px-5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFileId(f.id);
                        setActivePage('search-file');
                      }}
                      className="font-mono text-[12px] text-[#F2F4F3] hover:text-[#4ADE80] text-left"
                    >
                      {f.name}
                    </button>
                    <div className="text-[11px] text-[#6C7670]">{f.uploadedBy} · {f.uploadedAt}</div>
                  </td>
                  <td className="py-3 px-4 text-[#A6B0AA] whitespace-nowrap">{f.category}</td>
                  <td className="py-3 px-4 font-mono text-[12px] text-[#9CA6A0] whitespace-nowrap">{f.bikeUnit ?? '—'}</td>
                  <td className="py-3 px-4 font-mono text-[12px] text-[#9CA6A0] tabular-nums whitespace-nowrap">{f.sizeLabel}</td>
                  <td className="py-3 px-4">
                    <StatusText status={f.status} />
                  </td>
                  <td className="py-3 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteFile(f.id)}
                      className="p-1.5 rounded-md text-[#6C7670] hover:text-[#F06B6B] hover:bg-[#2B1717] transition-colors"
                      aria-label={`Delete ${f.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
