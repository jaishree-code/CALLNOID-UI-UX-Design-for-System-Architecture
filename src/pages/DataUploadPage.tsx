import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Database } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { BATCH_CODES, BIKE_UNITS } from '../data/seedData';

const SENSOR_CLUSTERS = [
  'Powertrain & BMS',
  'Braking & IMU',
  'CAN Telemetry',
  'Battery / BMS',
];

export function DataUploadPage() {
  const { submissions, submitStructuredData, setActivePage, setSelectedReportId } = usePortal();

  const [tab, setTab] = useState<'form' | 'csv'>('form');
  const [bikeUnit, setBikeUnit] = useState(BIKE_UNITS[0]);
  const [batchCode, setBatchCode] = useState(BATCH_CODES[0]);
  const [sensorCluster, setSensorCluster] = useState(SENSOR_CLUSTERS[0]);
  const [cycleCount, setCycleCount] = useState('1250');
  const [ambientTempC, setAmbientTempC] = useState('31.0');
  const [peakTorqueNm, setPeakTorqueNm] = useState('97.4');
  const [batteryVoltageV, setBatteryVoltageV] = useState('72.5');
  const [cellMaxTempC, setCellMaxTempC] = useState('42.2');
  const [brakePressureBar, setBrakePressureBar] = useState('64.0');
  const [notes, setNotes] = useState('');
  const [csvText, setCsvText] = useState('CND-EV4-108,BCH-2026-Q4A,Powertrain & BMS,1510,30.2,99.1,72.8,43.1,61.5,Track session nominal');
  const [lastReport, setLastReport] = useState<{ id: string; code: string; status: string } | null>(null);

  const outOfSpec = {
    torque: Number(peakTorqueNm) < 92,
    voltage: Number(batteryVoltageV) < 68 || Number(batteryVoltageV) > 75,
    temp: Number(cellMaxTempC) > 46,
    brake: Number(brakePressureBar) > 75,
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const { report } = submitStructuredData({
      bikeUnit,
      batchCode,
      sensorCluster,
      cycleCount: Number(cycleCount) || 0,
      ambientTempC: Number(ambientTempC) || 0,
      peakTorqueNm: Number(peakTorqueNm) || 0,
      batteryVoltageV: Number(batteryVoltageV) || 0,
      cellMaxTempC: Number(cellMaxTempC) || 0,
      brakePressureBar: Number(brakePressureBar) || 0,
      notes,
      source: 'Manual Form',
    });
    setLastReport({ id: report.id, code: report.reportCode, status: report.status });
    setNotes('');
  };

  const handleCsvSubmit = () => {
    const parts = csvText.trim().split(',').map((s) => s.trim());
    if (parts.length < 9) return;
    const { report } = submitStructuredData({
      bikeUnit: parts[0] || BIKE_UNITS[0],
      batchCode: parts[1] || BATCH_CODES[0],
      sensorCluster: parts[2] || SENSOR_CLUSTERS[0],
      cycleCount: Number(parts[3]) || 0,
      ambientTempC: Number(parts[4]) || 0,
      peakTorqueNm: Number(parts[5]) || 0,
      batteryVoltageV: Number(parts[6]) || 0,
      cellMaxTempC: Number(parts[7]) || 0,
      brakePressureBar: Number(parts[8]) || 0,
      notes: parts[9] || 'Imported via structured CSV row.',
      source: 'CSV Import',
    });
    setLastReport({ id: report.id, code: report.reportCode, status: report.status });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">Data Upload</h2>
          <p className="mt-1 text-[14px] text-[#9CA6A0]">
            Submit structured engineering datasets. Out-of-spec values are flagged automatically inside Check Report.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#151917] border border-[#232A26] shrink-0">
          <button
            type="button"
            onClick={() => setTab('form')}
            className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
              tab === 'form' ? 'bg-[#232A26] text-[#F2F4F3]' : 'text-[#8C9690] hover:text-[#F2F4F3]'
            }`}
          >
            Structured Form
          </button>
          <button
            type="button"
            onClick={() => setTab('csv')}
            className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
              tab === 'csv' ? 'bg-[#232A26] text-[#F2F4F3]' : 'text-[#8C9690] hover:text-[#F2F4F3]'
            }`}
          >
            CSV Quick Import
          </button>
        </div>
      </div>

      {lastReport && (
        <div className="p-4 rounded-xl bg-[#132119] border border-[#244A34] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[13px] text-[#E3F5EA]">
            <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
            <span>
              Routed to Check Report as <strong className="font-mono">{lastReport.code}</strong> ({lastReport.status}).
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedReportId(lastReport.id);
              setActivePage('check-report');
            }}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4ADE80] hover:underline whitespace-nowrap"
          >
            <span>Inspect report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 rounded-xl bg-[#151917] border border-[#232A26] p-6">
          {tab === 'form' ? (
            <form onSubmit={handleFormSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Bike Unit ID</label>
                  <select
                    value={bikeUnit}
                    onChange={(e) => setBikeUnit(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] font-mono text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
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
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] font-mono text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                  >
                    {BATCH_CODES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Sensor Cluster</label>
                  <select
                    value={sensorCluster}
                    onChange={(e) => setSensorCluster(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                  >
                    {SENSOR_CLUSTERS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-[#232A26]">
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Cycle Count</label>
                  <input
                    type="number"
                    value={cycleCount}
                    onChange={(e) => setCycleCount(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] font-mono text-[13px] text-[#F2F4F3] tabular-nums focus:outline-none focus:border-[#22C55E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Ambient Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={ambientTempC}
                    onChange={(e) => setAmbientTempC(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] font-mono text-[13px] text-[#F2F4F3] tabular-nums focus:outline-none focus:border-[#22C55E]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[12px] font-medium text-[#A6B0AA]">Peak Torque (Nm)</label>
                    <span className={`text-[11px] font-mono ${outOfSpec.torque ? 'text-[#F06B6B]' : 'text-[#6C7670]'}`}>≥ 92</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={peakTorqueNm}
                    onChange={(e) => setPeakTorqueNm(e.target.value)}
                    className={`w-full h-10 px-3 rounded-lg bg-[#0E1110] border font-mono text-[13px] text-[#F2F4F3] tabular-nums focus:outline-none ${
                      outOfSpec.torque ? 'border-[#6E3030]' : 'border-[#232A26] focus:border-[#22C55E]'
                    }`}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[12px] font-medium text-[#A6B0AA]">Pack Voltage (V)</label>
                    <span className={`text-[11px] font-mono ${outOfSpec.voltage ? 'text-[#F06B6B]' : 'text-[#6C7670]'}`}>68–75</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={batteryVoltageV}
                    onChange={(e) => setBatteryVoltageV(e.target.value)}
                    className={`w-full h-10 px-3 rounded-lg bg-[#0E1110] border font-mono text-[13px] text-[#F2F4F3] tabular-nums focus:outline-none ${
                      outOfSpec.voltage ? 'border-[#6E3030]' : 'border-[#232A26] focus:border-[#22C55E]'
                    }`}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[12px] font-medium text-[#A6B0AA]">Cell Max Temp (°C)</label>
                    <span className={`text-[11px] font-mono ${outOfSpec.temp ? 'text-[#F06B6B]' : 'text-[#6C7670]'}`}>≤ 46</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={cellMaxTempC}
                    onChange={(e) => setCellMaxTempC(e.target.value)}
                    className={`w-full h-10 px-3 rounded-lg bg-[#0E1110] border font-mono text-[13px] text-[#F2F4F3] tabular-nums focus:outline-none ${
                      outOfSpec.temp ? 'border-[#6E3030]' : 'border-[#232A26] focus:border-[#22C55E]'
                    }`}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[12px] font-medium text-[#A6B0AA]">Brake Pressure (bar)</label>
                    <span className={`text-[11px] font-mono ${outOfSpec.brake ? 'text-[#F06B6B]' : 'text-[#6C7670]'}`}>≤ 75</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={brakePressureBar}
                    onChange={(e) => setBrakePressureBar(e.target.value)}
                    className={`w-full h-10 px-3 rounded-lg bg-[#0E1110] border font-mono text-[13px] text-[#F2F4F3] tabular-nums focus:outline-none ${
                      outOfSpec.brake ? 'border-[#6E3030]' : 'border-[#232A26] focus:border-[#22C55E]'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Observation Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Document road conditions, anomalies, or sensor calibration context..."
                  className="w-full p-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto h-10 px-5 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Database className="w-4 h-4" />
                <span>Submit Structured Data</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="text-[14px] font-semibold text-[#F2F4F3]">Paste CSV Row</h3>
                <p className="text-[12px] text-[#6C7670] mt-1 font-mono">
                  bikeUnit,batchCode,sensorCluster,cycleCount,ambientTempC,peakTorqueNm,batteryVoltageV,cellMaxTempC,brakePressureBar,notes
                </p>
              </div>
              <textarea
                rows={4}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full p-3.5 rounded-lg bg-[#0E1110] border border-[#232A26] font-mono text-[12px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
              />
              <button
                type="button"
                onClick={handleCsvSubmit}
                className="h-10 px-5 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Database className="w-4 h-4" />
                <span>Import CSV Row</span>
              </button>
            </div>
          )}
        </section>

        {/* Recent Submissions */}
        <section className="xl:col-span-5 rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232A26]">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Recent Data Submissions</h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5 tabular-nums">{submissions.length} datasets stored</p>
          </div>
          <div className="divide-y divide-[#1E2421]">
            {submissions.slice(0, 6).map((s) => (
              <div key={s.id} className="px-5 py-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-medium text-[#F2F4F3]">{s.bikeUnit}</span>
                  <span className="text-[11px] text-[#6C7670] tabular-nums">{s.source} · {s.submittedAt}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums text-[#9CA6A0]">
                  <span>{s.peakTorqueNm.toFixed(1)} Nm</span>
                  <span>{s.batteryVoltageV.toFixed(1)} V</span>
                  <span className={s.cellMaxTempC > 46 ? 'text-[#F06B6B]' : ''}>{s.cellMaxTempC.toFixed(1)} °C</span>
                </div>
                <p className="text-[12px] text-[#6C7670] leading-snug">{s.notes}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
