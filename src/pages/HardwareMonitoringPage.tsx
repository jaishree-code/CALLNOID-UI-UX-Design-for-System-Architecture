import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Pause, Play, RefreshCw } from 'lucide-react';
import { StatusText } from '../components/StatusText';
import { usePortal } from '../context/PortalContext';
import { BIKE_UNITS, SENSOR_UNIT_IMAGE } from '../data/seedData';

export function HardwareMonitoringPage() {
  const {
    sensors,
    telemetrySeries,
    pipelineStages,
    autoFetchEnabled,
    setAutoFetchEnabled,
    fetchIntervalMs,
    setFetchIntervalMs,
    lastSyncedAt,
    totalPacketsIngested,
    fetchTelemetryNow,
    triggerPipelineSync,
    setActivePage,
  } = usePortal();

  const [selectedBike, setSelectedBike] = useState<'All' | string>('All');
  const [imgErr, setImgErr] = useState(false);

  const latest = telemetrySeries[telemetrySeries.length - 1];
  const visibleSensors = selectedBike === 'All' ? sensors : sensors.filter((s) => s.bikeUnit === selectedBike);

  const tooltipStyle = {
    backgroundColor: '#151917',
    border: '1px solid #2C3530',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#F2F4F3',
  };

  return (
    <div className="space-y-6">
      {/* Header & Live Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">
            Bike Hardware / Sensors
          </h2>
          <p className="mt-1 text-[14px] text-[#9CA6A0]">
            Real-time sensor connectivity, automatic data fetching, and Server Data Pipeline status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setAutoFetchEnabled(!autoFetchEnabled)}
            className={`h-9 px-3.5 rounded-lg border text-[13px] font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
              autoFetchEnabled
                ? 'bg-[#22C55E]/12 border-[#22C55E]/40 text-[#4ADE80]'
                : 'bg-[#151917] border-[#2B332E] text-[#C8D0CB] hover:bg-[#1C221F]'
            }`}
          >
            {autoFetchEnabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>Auto Fetch: {autoFetchEnabled ? 'On' : 'Paused'}</span>
          </button>

          <select
            value={fetchIntervalMs}
            onChange={(e) => setFetchIntervalMs(Number(e.target.value))}
            className="h-9 px-3 rounded-lg bg-[#151917] border border-[#232A26] font-mono text-[12px] text-[#E3E8E5] focus:outline-none focus:border-[#22C55E]"
            aria-label="Polling interval"
          >
            <option value={1000}>Interval: 1s</option>
            <option value={2000}>Interval: 2s</option>
            <option value={5000}>Interval: 5s</option>
          </select>

          <button
            type="button"
            onClick={fetchTelemetryNow}
            className="h-9 px-3.5 rounded-lg border border-[#2B332E] bg-[#151917] hover:bg-[#1C221F] text-[13px] font-medium text-[#E3E8E5] flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Fetch Now</span>
          </button>
        </div>
      </div>

      {/* Hardware Feature Banner + Live Readouts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-5 relative rounded-xl overflow-hidden border border-[#232A26] bg-[#101312] min-h-[220px]">
          {!imgErr ? (
            <img
              src={SENSOR_UNIT_IMAGE}
              alt="CALLNOID CNC wheel hub telemetry sensor module mounted near carbon brake rotor"
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#16201B] to-[#0D100F]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0C]/92 via-[#0B0D0C]/25 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[12px] text-[#4ADE80] font-medium">
                <span
                  className={`w-2 h-2 rounded-full ${autoFetchEnabled ? 'bg-[#22C55E] animate-pulse' : 'bg-[#6C7670]'}`}
                  aria-hidden="true"
                />
                <span>{autoFetchEnabled ? 'Live telemetry stream active' : 'Stream paused'}</span>
              </div>
              <div className="mt-1 font-mono text-[13px] text-[#E3E8E5] tabular-nums">
                {totalPacketsIngested.toLocaleString()} packets · Last sync {lastSyncedAt}
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26] flex flex-col justify-between">
            <div className="text-[12px] text-[#8C9690]">Motor Speed</div>
            <div className="font-mono text-[24px] font-semibold text-[#F2F4F3] tabular-nums mt-2">
              {latest?.rpm.toLocaleString()} <span className="text-[12px] font-normal text-[#6C7670]">RPM</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26] flex flex-col justify-between">
            <div className="text-[12px] text-[#8C9690]">Live Torque</div>
            <div className="font-mono text-[24px] font-semibold text-[#4ADE80] tabular-nums mt-2">
              {latest?.torqueNm.toFixed(1)} <span className="text-[12px] font-normal text-[#6C7670]">Nm</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26] flex flex-col justify-between">
            <div className="text-[12px] text-[#8C9690]">Pack Voltage</div>
            <div className="font-mono text-[24px] font-semibold text-[#F2F4F3] tabular-nums mt-2">
              {latest?.packVoltageV.toFixed(1)} <span className="text-[12px] font-normal text-[#6C7670]">V</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26] flex flex-col justify-between">
            <div className="text-[12px] text-[#8C9690]">Battery Cell Temp</div>
            <div
              className={`font-mono text-[24px] font-semibold tabular-nums mt-2 ${
                (latest?.batteryTempC ?? 0) > 45 ? 'text-[#E5A232]' : 'text-[#F2F4F3]'
              }`}
            >
              {latest?.batteryTempC.toFixed(1)} <span className="text-[12px] font-normal text-[#6C7670]">°C</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26] flex flex-col justify-between">
            <div className="text-[12px] text-[#8C9690]">Brake Pressure</div>
            <div className="font-mono text-[24px] font-semibold text-[#F2F4F3] tabular-nums mt-2">
              {latest?.brakeBar.toFixed(1)} <span className="text-[12px] font-normal text-[#6C7670]">bar</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#151917] border border-[#232A26] flex flex-col justify-between">
            <div className="text-[12px] text-[#8C9690]">IMU Lean Angle</div>
            <div className="font-mono text-[24px] font-semibold text-[#F2F4F3] tabular-nums mt-2">
              {latest?.leanAngleDeg.toFixed(1)} <span className="text-[12px] font-normal text-[#6C7670]">deg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Streaming Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="rounded-xl bg-[#151917] border border-[#232A26] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Live RPM & Torque Stream</h3>
              <p className="text-[12px] text-[#6C7670]">Rolling window of auto-fetched CAN-FD frames</p>
            </div>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetrySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222925" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: '#7D8781', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fill: '#7D8781', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: '#7D8781', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line yAxisId="left" type="monotone" dataKey="rpm" name="Motor RPM" stroke="#22C55E" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line yAxisId="right" type="monotone" dataKey="torqueNm" name="Torque Nm" stroke="#9CA6A0" strokeWidth={1.6} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl bg-[#151917] border border-[#232A26] p-5">
          <div className="mb-3">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Battery Thermal & Brake Line Stream</h3>
            <p className="text-[12px] text-[#6C7670]">Continuous thermistor (°C) and hydraulic pressure (bar) readout</p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetrySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222925" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: '#7D8781', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#7D8781', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="batteryTempC" name="Cell Temp (°C)" stroke="#E5A232" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="brakeBar" name="Brake Pressure (bar)" stroke="#4ADE80" strokeWidth={1.6} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Server Data Pipeline Status */}
      <section className="rounded-xl bg-[#151917] border border-[#232A26] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Server Data Pipeline Status</h3>
            <p className="text-[12px] text-[#6C7670]">
              Automated ingestion route from bike sensors to Check Report and Check Product Analysis
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={triggerPipelineSync}
              className="h-8 px-3 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[12px] font-semibold transition-colors whitespace-nowrap"
            >
              Sync & Flush Buffer
            </button>
            <button
              type="button"
              onClick={() => setActivePage('check-report')}
              className="h-8 px-3 rounded-lg border border-[#2B332E] text-[12px] font-medium text-[#C8D0CB] hover:bg-[#1D2320] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Check Report</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {pipelineStages.map((stage, idx) => (
            <div key={stage.id} className="p-3.5 rounded-lg bg-[#101312] border border-[#222925] flex flex-col justify-between gap-2.5">
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#6C7670] tabular-nums">
                  <span>Stage 0{idx + 1}</span>
                  <span>{stage.latencyMs} ms</span>
                </div>
                <div className="mt-1 text-[13px] font-medium text-[#F2F4F3] leading-snug">{stage.name}</div>
                <div className="mt-0.5 text-[11px] text-[#6C7670] leading-snug">{stage.detail}</div>
              </div>
              <div className="pt-2 border-t border-[#1D2320] flex items-center justify-between gap-2">
                <StatusText status={stage.status} />
                <span className="font-mono text-[11px] text-[#8C9690] tabular-nums">
                  {stage.queuedCount > 0 ? `${stage.queuedCount} queued` : `${stage.throughputPerMin}/m`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bike Sensor Nodes Table */}
      <section className="rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#232A26] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Connected Bike Sensors</h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5">Live node health, bus protocol, and latest sampled value</p>
          </div>
          <select
            value={selectedBike}
            onChange={(e) => setSelectedBike(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] font-mono text-[12px] text-[#E3E8E5] focus:outline-none focus:border-[#22C55E]"
            aria-label="Filter sensors by bike unit"
          >
            <option value="All">All Bike Units</option>
            {BIKE_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232A26] text-[11px] font-medium text-[#6C7670]">
                <th className="py-3 px-5">Sensor Module</th>
                <th className="py-3 px-4">Bike Unit</th>
                <th className="py-3 px-4">Protocol</th>
                <th className="py-3 px-4">Rate</th>
                <th className="py-3 px-4">Latest Reading</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2421] text-[13px]">
              {visibleSensors.map((sen) => (
                <tr key={sen.id} className="hover:bg-[#191F1C] transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="font-medium text-[#F2F4F3]">{sen.name}</div>
                    <div className="text-[11px] text-[#6C7670]">Updated {sen.lastHeartbeat}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[12px] text-[#A6B0AA] whitespace-nowrap">{sen.bikeUnit}</td>
                  <td className="py-3.5 px-4 font-mono text-[12px] text-[#8C9690] whitespace-nowrap">{sen.busProtocol}</td>
                  <td className="py-3.5 px-4 font-mono text-[12px] text-[#A6B0AA] tabular-nums whitespace-nowrap">{sen.sampleRateHz} Hz</td>
                  <td className="py-3.5 px-4 font-mono text-[12px] text-[#E3E8E5] tabular-nums whitespace-nowrap">{sen.lastReading}</td>
                  <td className="py-3.5 px-5 text-right">
                    <StatusText status={sen.status} />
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
