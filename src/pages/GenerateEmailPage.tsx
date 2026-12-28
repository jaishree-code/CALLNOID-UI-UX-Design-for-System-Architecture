import { useMemo, useState } from 'react';
import { Check, Copy, MailPlus } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { Department } from '../types/portal';

const DEPARTMENTS: Department[] = [
  'Powertrain Engineering',
  'Hardware & Sensors',
  'Diagnostics & QA',
  'Firmware Systems',
  'Fleet Operations',
  'Administration',
];

type PatternId = 'first.last' | 'f.last' | 'first.dept' | 'custom';

function slug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, '');
}

export function GenerateEmailPage() {
  const { employees, emailRecords, saveGeneratedEmail, notify } = usePortal();

  const [mode, setMode] = useState<'existing' | 'new'>('existing');
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[1]?.id ?? employees[0]?.id ?? '');
  const [firstName, setFirstName] = useState('Aarav');
  const [lastName, setLastName] = useState('Sharma');
  const [department, setDepartment] = useState<Department>('Powertrain Engineering');
  const [pattern, setPattern] = useState<PatternId>('first.last');
  const [customLocal, setCustomLocal] = useState('aarav.testlab');
  const [assignToEmployee, setAssignToEmployee] = useState(true);
  const [copied, setCopied] = useState(false);

  const selectedEmployee = employees.find((e) => e.id === selectedEmpId);

  const effectiveFirst = mode === 'existing' ? selectedEmployee?.firstName ?? '' : firstName;
  const effectiveLast = mode === 'existing' ? selectedEmployee?.lastName ?? '' : lastName;
  const effectiveDept = mode === 'existing' ? selectedEmployee?.department ?? department : department;
  const effectiveName = `${effectiveFirst} ${effectiveLast}`.trim() || 'Employee';

  const generatedResult = useMemo(() => {
    const f = slug(effectiveFirst) || 'user';
    const l = slug(effectiveLast) || 'member';
    const deptShort = slug(effectiveDept.split(' ')[0]) || 'ops';

    let base = `${f}.${l}`;
    if (pattern === 'f.last') base = `${f[0]}.${l}`;
    if (pattern === 'first.dept') base = `${f}.${deptShort}`;
    if (pattern === 'custom') base = slug(customLocal.replace(/\./g, 'DOT')).replace(/dot/gi, '.') || `${f}.${l}`;

    const existingSet = new Set(
      employees
        .filter((e) => (mode === 'existing' ? e.id !== selectedEmpId : true))
        .map((e) => e.email.toLowerCase())
    );

    let candidate = `${base}@callnoid.com`;
    let collided = false;
    if (existingSet.has(candidate)) {
      collided = true;
      let i = 2;
      while (existingSet.has(`${base}${i}@callnoid.com`)) i += 1;
      candidate = `${base}${i}@callnoid.com`;
    }

    return { email: candidate, collided };
  }, [customLocal, effectiveDept, effectiveFirst, effectiveLast, employees, mode, pattern, selectedEmpId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedResult.email);
      setCopied(true);
      notify(`Copied ${generatedResult.email}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Copy not available in this browser context.');
    }
  };

  const handleSave = () => {
    saveGeneratedEmail({
      employeeId: mode === 'existing' ? selectedEmpId : undefined,
      employeeName: effectiveName,
      department: effectiveDept,
      pattern,
      generatedEmail: generatedResult.email,
      assignToEmployee: mode === 'existing' && assignToEmployee,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">
          Generate Email ID
        </h2>
        <p className="mt-1 text-[14px] text-[#9CA6A0]">
          Provision collision-checked @callnoid.com addresses and assign them directly to employee records.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Builder Form */}
        <section className="xl:col-span-6 rounded-xl bg-[#151917] border border-[#232A26] p-6 space-y-5">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0E1110] border border-[#232A26]">
            <button
              type="button"
              onClick={() => setMode('existing')}
              className={`py-2 px-3 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap ${
                mode === 'existing' ? 'bg-[#212724] text-[#F2F4F3]' : 'text-[#8C9690] hover:text-[#F2F4F3]'
              }`}
            >
              Existing Employee
            </button>
            <button
              type="button"
              onClick={() => setMode('new')}
              className={`py-2 px-3 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap ${
                mode === 'new' ? 'bg-[#212724] text-[#F2F4F3]' : 'text-[#8C9690] hover:text-[#F2F4F3]'
              }`}
            >
              New Hire Draft
            </button>
          </div>

          {mode === 'existing' ? (
            <div>
              <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Select Employee</label>
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.fullName} ({emp.employeeCode}) — {emp.department}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as Department)}
                  className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#A6B0AA] mb-2">Naming Pattern</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'first.last', label: 'first.last' },
                  { id: 'f.last', label: 'f.last' },
                  { id: 'first.dept', label: 'first.dept' },
                  { id: 'custom', label: 'custom' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPattern(opt.id)}
                  className={`py-2 px-2.5 rounded-lg font-mono text-[12px] border transition-colors whitespace-nowrap ${
                    pattern === opt.id
                      ? 'bg-[#22C55E]/12 border-[#22C55E]/40 text-[#4ADE80]'
                      : 'bg-[#0E1110] border-[#232A26] text-[#8C9690] hover:text-[#F2F4F3]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {pattern === 'custom' && (
            <div>
              <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Custom Local Alias</label>
              <input
                type="text"
                value={customLocal}
                onChange={(e) => setCustomLocal(e.target.value)}
                placeholder="name.alias"
                className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] font-mono text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
              />
            </div>
          )}

          {/* Live Preview */}
          <div className="p-4 rounded-lg bg-[#0E1110] border border-[#262E29]">
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#6C7670] mb-1.5">
              <span>Generated Corporate Address</span>
              <span>{generatedResult.collided ? 'Duplicate resolved automatically' : 'Available'}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[16px] sm:text-[18px] font-medium text-[#4ADE80] truncate">
                {generatedResult.email}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="h-8 px-2.5 rounded-md border border-[#2B332E] bg-[#151917] text-[12px] text-[#C8D0CB] hover:text-[#F2F4F3] flex items-center gap-1.5 shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {mode === 'existing' && (
            <label className="flex items-center gap-2.5 text-[13px] text-[#C8D0CB] cursor-pointer">
              <input
                type="checkbox"
                checked={assignToEmployee}
                onChange={(e) => setAssignToEmployee(e.target.checked)}
                className="w-4 h-4 accent-[#22C55E]"
              />
              <span>Immediately assign this address to {selectedEmployee?.fullName}&apos;s profile</span>
            </label>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="w-full h-10 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MailPlus className="w-4 h-4" />
            <span>Save Generated Email ID</span>
          </button>
        </section>

        {/* Generated History */}
        <section className="xl:col-span-6 rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232A26]">
            <h3 className="font-display text-[15px] font-semibold text-[#F2F4F3]">Provisioned Email History</h3>
            <p className="text-[12px] text-[#6C7670] mt-0.5 tabular-nums">{emailRecords.length} corporate IDs recorded</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#232A26] text-[11px] font-medium text-[#6C7670]">
                  <th className="py-3 px-5">Email ID</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Pattern</th>
                  <th className="py-3 px-5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2421] text-[13px]">
                {emailRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#191F1C] transition-colors">
                    <td className="py-3 px-5 font-mono text-[12px] text-[#4ADE80] whitespace-nowrap">
                      {rec.generatedEmail}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[#F2F4F3] font-medium">{rec.employeeName}</div>
                      <div className="text-[11px] text-[#6C7670]">{rec.department}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[12px] text-[#8C9690] whitespace-nowrap">{rec.pattern}</td>
                    <td className="py-3 px-5 text-right text-[12px] text-[#8C9690] tabular-nums whitespace-nowrap">
                      {rec.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
