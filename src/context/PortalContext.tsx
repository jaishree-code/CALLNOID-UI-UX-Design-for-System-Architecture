import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  SEED_ACTIVITIES,
  SEED_CHANNELS,
  SEED_EMAIL_RECORDS,
  SEED_EMPLOYEES,
  SEED_FILES,
  SEED_MESSAGES,
  SEED_PIPELINE,
  SEED_REPORTS,
  SEED_SENSORS,
  SEED_SUBMISSIONS,
  SEED_TELEMETRY_SERIES,
} from '../data/seedData';
import type {
  ActivityItem,
  ChatChannel,
  ChatMessage,
  CheckReport,
  DataSubmission,
  Department,
  Employee,
  FileCategory,
  GeneratedEmailRecord,
  PageId,
  PipelineStage,
  PortalFile,
  ReportStatus,
  SensorNode,
  SessionUser,
  TelemetryPoint,
  UserRole,
} from '../types/portal';

const STORAGE_KEY = 'callnoid_portal_state_v1';

interface PersistedState {
  employees: Employee[];
  emailRecords: GeneratedEmailRecord[];
  messages: ChatMessage[];
  files: PortalFile[];
  submissions: DataSubmission[];
  reports: CheckReport[];
  activities: ActivityItem[];
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      throw new Error('empty');
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      employees: parsed.employees?.length ? parsed.employees : SEED_EMPLOYEES,
      emailRecords: parsed.emailRecords?.length ? parsed.emailRecords : SEED_EMAIL_RECORDS,
      messages: parsed.messages?.length ? parsed.messages : SEED_MESSAGES,
      files: parsed.files?.length ? parsed.files : SEED_FILES,
      submissions: parsed.submissions?.length ? parsed.submissions : SEED_SUBMISSIONS,
      reports: parsed.reports?.length ? parsed.reports : SEED_REPORTS,
      activities: parsed.activities?.length ? parsed.activities : SEED_ACTIVITIES,
    };
  } catch {
    return {
      employees: SEED_EMPLOYEES,
      emailRecords: SEED_EMAIL_RECORDS,
      messages: SEED_MESSAGES,
      files: SEED_FILES,
      submissions: SEED_SUBMISSIONS,
      reports: SEED_REPORTS,
      activities: SEED_ACTIVITIES,
    };
  }
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatNowStamp(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toTimeString().slice(0, 5);
  return `${date} ${time}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface PortalContextValue {
  user: SessionUser | null;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedReportId: string | null;
  setSelectedReportId: (id: string | null) => void;
  selectedFileId: string | null;
  setSelectedFileId: (id: string | null) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  login: (email: string, password: string, role: UserRole) => { ok: boolean; error?: string };
  logout: () => void;

  employees: Employee[];
  addEmployee: (input: Omit<Employee, 'id' | 'employeeCode' | 'fullName'>) => Employee;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  emailRecords: GeneratedEmailRecord[];
  saveGeneratedEmail: (record: {
    employeeId?: string;
    employeeName: string;
    department: Department;
    pattern: string;
    generatedEmail: string;
    assignToEmployee: boolean;
  }) => void;

  channels: ChatChannel[];
  messages: ChatMessage[];
  sendMessage: (
    channelId: string,
    content: string,
    attachment?: { name: string; sizeLabel: string; fileId?: string }
  ) => void;
  markChannelRead: (channelId: string) => void;

  files: PortalFile[];
  addFile: (input: {
    name: string;
    category: FileCategory;
    sizeBytes: number;
    description: string;
    bikeUnit?: string;
    batchCode?: string;
    objectUrl?: string;
  }) => PortalFile;
  deleteFile: (id: string) => void;

  submissions: DataSubmission[];
  submitStructuredData: (input: Omit<DataSubmission, 'id' | 'submittedBy' | 'submittedAt'>) => {
    submission: DataSubmission;
    report: CheckReport;
  };

  reports: CheckReport[];
  updateReportStatus: (id: string, status: ReportStatus, note: string) => void;

  sensors: SensorNode[];
  telemetrySeries: TelemetryPoint[];
  pipelineStages: PipelineStage[];
  autoFetchEnabled: boolean;
  setAutoFetchEnabled: (enabled: boolean) => void;
  fetchIntervalMs: number;
  setFetchIntervalMs: (ms: number) => void;
  lastSyncedAt: string;
  totalPacketsIngested: number;
  fetchTelemetryNow: () => void;
  triggerPipelineSync: () => void;

  activities: ActivityItem[];
  resetDemoToast: string | null;
  notify: (msg: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadPersisted(), []);

  const [user, setUser] = useState<SessionUser | null>(null);
  const [activePage, setActivePageState] = useState<PageId>('admin-dashboard');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const [employees, setEmployees] = useState<Employee[]>(initial.employees);
  const [emailRecords, setEmailRecords] = useState<GeneratedEmailRecord[]>(initial.emailRecords);
  const [channels, setChannels] = useState<ChatChannel[]>(SEED_CHANNELS);
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [files, setFiles] = useState<PortalFile[]>(initial.files);
  const [submissions, setSubmissions] = useState<DataSubmission[]>(initial.submissions);
  const [reports, setReports] = useState<CheckReport[]>(initial.reports);
  const [activities, setActivities] = useState<ActivityItem[]>(initial.activities);

  const [sensors, setSensors] = useState<SensorNode[]>(SEED_SENSORS);
  const [telemetrySeries, setTelemetrySeries] = useState<TelemetryPoint[]>(SEED_TELEMETRY_SERIES);
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>(SEED_PIPELINE);
  const [autoFetchEnabled, setAutoFetchEnabled] = useState(true);
  const [fetchIntervalMs, setFetchIntervalMs] = useState(2000);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(new Date().toLocaleTimeString([], { hour12: false }));
  const [totalPacketsIngested, setTotalPacketsIngested] = useState(148920);
  const [resetDemoToast, setResetDemoToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setResetDemoToast(msg);
  }, []);

  useEffect(() => {
    if (!resetDemoToast) return;
    const t = window.setTimeout(() => setResetDemoToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [resetDemoToast]);

  useEffect(() => {
    const payload: PersistedState = {
      employees,
      emailRecords,
      messages,
      files: files.map(({ objectUrl: _omit, ...rest }) => rest),
      submissions,
      reports,
      activities: activities.slice(0, 30),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [employees, emailRecords, messages, files, submissions, reports, activities]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (user) {
          setSearchOpen((prev) => !prev);
        }
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user]);

  const setActivePage = useCallback(
    (page: PageId) => {
      if (user?.role === 'employee' && (page === 'admin-dashboard' || page === 'employee-manage' || page === 'generate-email')) {
        setActivePageState('employee-dashboard');
        return;
      }
      setActivePageState(page);
    },
    [user]
  );

  const pushActivity = useCallback((item: Omit<ActivityItem, 'id' | 'timestamp'>) => {
    setActivities((prev) => [
      {
        ...item,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: 'Just now',
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const fetchTelemetryNow = useCallback(() => {
    const now = new Date();
    const label = now.toTimeString().slice(0, 8);
    setTelemetrySeries((prev) => {
      const last = prev[prev.length - 1] ?? SEED_TELEMETRY_SERIES[0];
      const delta = (Math.random() - 0.48) * 2;
      const next: TelemetryPoint = {
        time: label,
        rpm: Math.max(3800, Math.min(8200, Math.round(last.rpm + delta * 360))),
        torqueNm: Number(Math.max(58, Math.min(104, last.torqueNm + delta * 4.2)).toFixed(1)),
        batteryTempC: Number(Math.max(36.5, Math.min(46.8, last.batteryTempC + (Math.random() - 0.46) * 0.5)).toFixed(1)),
        packVoltageV: Number(Math.max(69.5, Math.min(74.2, last.packVoltageV + (Math.random() - 0.52) * 0.15)).toFixed(1)),
        brakeBar: Number(Math.max(10, Math.min(74, last.brakeBar + (Math.random() - 0.5) * 18)).toFixed(1)),
        leanAngleDeg: Number(Math.max(-28, Math.min(34, last.leanAngleDeg + (Math.random() - 0.5) * 9)).toFixed(1)),
      };
      return [...prev.slice(-21), next];
    });

    setSensors((prev) =>
      prev.map((s) => {
        if (s.status === 'Offline') return s;
        if (s.id === 'sen-1') {
          const lean = (Math.random() * 24 + 4).toFixed(1);
          const g = (Math.random() * 0.45 + 0.08).toFixed(2);
          return { ...s, lastReading: `${lean}° lean · ${g}g lat`, lastHeartbeat: 'Just now' };
        }
        if (s.id === 'sen-2') {
          const kmh = (64 + Math.random() * 26).toFixed(1);
          const rpm = Math.round(5200 + Math.random() * 2100);
          return { ...s, lastReading: `${kmh} km/h · ${rpm.toLocaleString()} RPM`, lastHeartbeat: 'Just now' };
        }
        if (s.id === 'sen-3') {
          const v = (71.6 + Math.random() * 1.4).toFixed(1);
          const c = (39.4 + Math.random() * 4.2).toFixed(1);
          return { ...s, lastReading: `${v} V · ${c} °C max`, lastHeartbeat: 'Just now' };
        }
        if (s.id === 'sen-4') {
          const bar = (36 + Math.random() * 34).toFixed(1);
          return { ...s, lastReading: `${bar} bar peak`, lastHeartbeat: s.status === 'Delayed' ? '2s ago' : 'Just now' };
        }
        if (s.id === 'sen-5') {
          const amp = (118 + Math.random() * 48).toFixed(1);
          const nm = (78 + Math.random() * 22).toFixed(1);
          return { ...s, lastReading: `${amp} A · ${nm} Nm`, lastHeartbeat: 'Just now' };
        }
        return s;
      })
    );

    setTotalPacketsIngested((prev) => prev + Math.floor(24 + Math.random() * 18));
    setLastSyncedAt(label);
    setPipelineStages((prev) =>
      prev.map((st, idx) => ({
        ...st,
        throughputPerMin: Math.max(400, st.throughputPerMin + Math.round((Math.random() - 0.5) * 40)),
        latencyMs: Math.max(8, st.latencyMs + Math.round((Math.random() - 0.5) * 4)),
        queuedCount: idx === 0 || idx === 4 ? 0 : Math.max(0, st.queuedCount + Math.round((Math.random() - 0.55) * 6)),
      }))
    );
  }, []);

  useEffect(() => {
    if (!autoFetchEnabled) return;
    const timer = window.setInterval(fetchTelemetryNow, fetchIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoFetchEnabled, fetchIntervalMs, fetchTelemetryNow]);

  const triggerPipelineSync = useCallback(() => {
    fetchTelemetryNow();
    setPipelineStages((prev) =>
      prev.map((st) => ({
        ...st,
        status: 'Healthy',
        queuedCount: 0,
      }))
    );
    setReports((prev) =>
      prev.map((rpt) =>
        rpt.status === 'Pending Sync'
          ? {
              ...rpt,
              status: 'In Review',
              updatedAt: formatNowStamp(),
              metrics: rpt.metrics.map((m) =>
                m.label === 'Pipeline Sync' ? { ...m, measured: 'Synced', inSpec: true } : m
              ),
            }
          : rpt
      )
    );
    pushActivity({
      actor: user?.name ?? 'System',
      action: 'Synced pipeline buffer',
      target: 'Server Data Pipeline',
      category: 'Hardware',
    });
    notify('Server data pipeline synced. Queued telemetry flushed to Check Report.');
  }, [fetchTelemetryNow, notify, pushActivity, user]);

  const login = useCallback(
    (email: string, password: string, role: UserRole) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password.trim()) {
        return { ok: false, error: 'Enter both your CALLNOID email ID and password.' };
      }

      if (role === 'admin') {
        const matched = employees.find((e) => e.email.toLowerCase() === normalized && e.role === 'admin');
        if (matched || normalized === 'admin@callnoid.com') {
          setUser({
            id: matched?.id ?? 'emp-1',
            name: matched?.fullName ?? 'Vikram Nair',
            email: matched?.email ?? 'admin@callnoid.com',
            role: 'admin',
            title: matched?.title ?? 'Director of Vehicle Systems',
            department: matched?.department ?? 'Administration',
          });
          setActivePageState('admin-dashboard');
          return { ok: true };
        }
        return {
          ok: false,
          error: 'No Admin account matches that email. Use admin@callnoid.com or switch role to Employee.',
        };
      }

      const matchedEmp = employees.find((e) => e.email.toLowerCase() === normalized);
      if (matchedEmp || normalized.endsWith('@callnoid.com')) {
        setUser({
          id: matchedEmp?.id ?? 'emp-2',
          name: matchedEmp?.fullName ?? normalized.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          email: matchedEmp?.email ?? normalized,
          role: 'employee',
          title: matchedEmp?.title ?? 'Telemetry Engineer',
          department: matchedEmp?.department ?? 'Hardware & Sensors',
        });
        setActivePageState('employee-dashboard');
        return { ok: true };
      }

      return {
        ok: false,
        error: 'Use a valid @callnoid.com employee email (for example ananya.rao@callnoid.com).',
      };
    },
    [employees]
  );

  const logout = useCallback(() => {
    setUser(null);
    setSearchOpen(false);
    setSelectedFileId(null);
    setSelectedReportId(null);
  }, []);

  const addEmployee = useCallback(
    (input: Omit<Employee, 'id' | 'employeeCode' | 'fullName'>) => {
      const nextNum = employees.reduce((max, e) => {
        const n = Number(e.employeeCode.replace(/\D/g, '')) || 0;
        return Math.max(max, n);
      }, 0) + 1;

      const created: Employee = {
        ...input,
        id: `emp-${Date.now()}`,
        employeeCode: `CND-${String(nextNum).padStart(3, '0')}`,
        fullName: `${input.firstName.trim()} ${input.lastName.trim()}`.trim(),
      };
      setEmployees((prev) => [created, ...prev]);
      pushActivity({
        actor: user?.name ?? 'Admin',
        action: 'Added employee',
        target: `${created.fullName} (${created.employeeCode})`,
        category: 'Employee',
      });
      notify(`Added ${created.fullName} to employee directory.`);
      return created;
    },
    [employees, notify, pushActivity, user]
  );

  const updateEmployee = useCallback(
    (id: string, patch: Partial<Employee>) => {
      setEmployees((prev) =>
        prev.map((emp) => {
          if (emp.id !== id) return emp;
          const nextFirst = patch.firstName ?? emp.firstName;
          const nextLast = patch.lastName ?? emp.lastName;
          return {
            ...emp,
            ...patch,
            firstName: nextFirst,
            lastName: nextLast,
            fullName: `${nextFirst} ${nextLast}`.trim(),
          };
        })
      );
      pushActivity({
        actor: user?.name ?? 'Admin',
        action: 'Updated employee profile',
        target: patch.fullName || employees.find((e) => e.id === id)?.fullName || id,
        category: 'Employee',
      });
      notify('Employee record updated.');
    },
    [employees, notify, pushActivity, user]
  );

  const deleteEmployee = useCallback(
    (id: string) => {
      const target = employees.find((e) => e.id === id);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
      if (target) {
        pushActivity({
          actor: user?.name ?? 'Admin',
          action: 'Removed employee',
          target: target.fullName,
          category: 'Employee',
        });
        notify(`Removed ${target.fullName}.`);
      }
    },
    [employees, notify, pushActivity, user]
  );

  const saveGeneratedEmail = useCallback(
    (record: {
      employeeId?: string;
      employeeName: string;
      department: Department;
      pattern: string;
      generatedEmail: string;
      assignToEmployee: boolean;
    }) => {
      const created: GeneratedEmailRecord = {
        id: `em-${Date.now()}`,
        employeeId: record.employeeId,
        employeeName: record.employeeName,
        department: record.department,
        pattern: record.pattern,
        generatedEmail: record.generatedEmail,
        createdBy: user?.name ?? 'Admin',
        createdAt: formatNowStamp(),
        assigned: Boolean(record.assignToEmployee && record.employeeId),
      };
      setEmailRecords((prev) => [created, ...prev]);
      if (record.assignToEmployee && record.employeeId) {
        setEmployees((prev) =>
          prev.map((e) =>
            e.id === record.employeeId
              ? { ...e, email: record.generatedEmail, emailGeneratedAt: new Date().toISOString().slice(0, 10) }
              : e
          )
        );
      }
      pushActivity({
        actor: user?.name ?? 'Admin',
        action: 'Generated corporate email',
        target: record.generatedEmail,
        category: 'Email',
      });
      notify(`Email ID ${record.generatedEmail} saved${created.assigned ? ' and assigned' : ''}.`);
    },
    [notify, pushActivity, user]
  );

  const sendMessage = useCallback(
    (
      channelId: string,
      content: string,
      attachment?: { name: string; sizeLabel: string; fileId?: string }
    ) => {
      if (!content.trim() && !attachment) return;
      const msg: ChatMessage = {
        id: `msg-${Date.now()}`,
        channelId,
        senderName: user?.name ?? 'Portal User',
        senderEmail: user?.email ?? 'user@callnoid.com',
        senderRole: user?.role ?? 'employee',
        content: content.trim(),
        timestamp: formatNowTime(),
        dateGroup: 'Today',
        attachment,
      };
      setMessages((prev) => [...prev, msg]);
    },
    [user]
  );

  const markChannelRead = useCallback((channelId: string) => {
    setChannels((prev) => prev.map((ch) => (ch.id === channelId ? { ...ch, unread: 0 } : ch)));
  }, []);

  const addFile = useCallback(
    (input: {
      name: string;
      category: FileCategory;
      sizeBytes: number;
      description: string;
      bikeUnit?: string;
      batchCode?: string;
      objectUrl?: string;
    }) => {
      const ext = input.name.includes('.') ? input.name.split('.').pop()!.toUpperCase() : 'FILE';
      const created: PortalFile = {
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: input.name,
        extension: ext,
        category: input.category,
        sizeBytes: input.sizeBytes,
        sizeLabel: formatBytes(input.sizeBytes),
        uploadedBy: user?.name ?? 'Portal User',
        uploadedAt: formatNowStamp(),
        bikeUnit: input.bikeUnit,
        batchCode: input.batchCode,
        description: input.description || 'Uploaded via CALLNOID File Upload module.',
        status: 'Synced',
        objectUrl: input.objectUrl,
      };
      setFiles((prev) => [created, ...prev]);
      pushActivity({
        actor: user?.name ?? 'Portal User',
        action: 'Uploaded file',
        target: created.name,
        category: 'File',
      });
      return created;
    },
    [pushActivity, user]
  );

  const deleteFile = useCallback(
    (id: string) => {
      const target = files.find((f) => f.id === id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
      if (target) notify(`Removed ${target.name} from repository.`);
    },
    [files, notify]
  );

  const submitStructuredData = useCallback(
    (input: Omit<DataSubmission, 'id' | 'submittedBy' | 'submittedAt'>) => {
      const submission: DataSubmission = {
        ...input,
        id: `sub-${Date.now()}`,
        submittedBy: user?.name ?? 'Portal User',
        submittedAt: formatNowStamp(),
      };
      setSubmissions((prev) => [submission, ...prev]);

      const torqueOk = input.peakTorqueNm >= 92;
      const voltageOk = input.batteryVoltageV >= 68 && input.batteryVoltageV <= 75;
      const tempOk = input.cellMaxTempC <= 46;
      const brakeOk = input.brakePressureBar <= 75;
      const allOk = torqueOk && voltageOk && tempOk && brakeOk;

      const reportNum = 86 + reports.length;
      const report: CheckReport = {
        id: `rpt-${Date.now()}`,
        reportCode: `RPT-2612-${String(reportNum).padStart(3, '0')}`,
        title: `${input.sensorCluster} Check (${input.bikeUnit})`,
        bikeUnit: input.bikeUnit,
        batchCode: input.batchCode,
        subsystem: input.sensorCluster.includes('Brake')
          ? 'Braking'
          : input.sensorCluster.includes('BMS') || input.sensorCluster.includes('Battery')
            ? 'Battery / BMS'
            : input.sensorCluster.includes('CAN')
              ? 'CAN Telemetry'
              : 'Powertrain',
        source: 'Data Upload',
        status: allOk ? 'Passed' : 'Flagged',
        updatedAt: formatNowStamp(),
        reviewer: user?.name ?? 'Portal User',
        summaryNote: input.notes || (allOk ? 'Submitted dataset passed all automated checks.' : 'One or more sensor values exceeded spec threshold.'),
        metrics: [
          { label: 'Peak Torque', measured: `${input.peakTorqueNm.toFixed(1)} Nm`, threshold: '≥ 92.0 Nm', inSpec: torqueOk },
          { label: 'Pack Voltage', measured: `${input.batteryVoltageV.toFixed(1)} V`, threshold: '68.0 – 75.0 V', inSpec: voltageOk },
          { label: 'Cell Max Temp', measured: `${input.cellMaxTempC.toFixed(1)} °C`, threshold: '≤ 46.0 °C', inSpec: tempOk },
          { label: 'Brake Pressure', measured: `${input.brakePressureBar.toFixed(1)} bar`, threshold: '≤ 75.0 bar', inSpec: brakeOk },
        ],
      };

      setReports((prev) => [report, ...prev]);
      pushActivity({
        actor: user?.name ?? 'Portal User',
        action: 'Submitted structured data',
        target: `${input.bikeUnit} · ${report.reportCode}`,
        category: 'Data',
      });
      notify(`Dataset submitted and routed to Check Report (${report.reportCode}).`);
      return { submission, report };
    },
    [notify, pushActivity, reports.length, user]
  );

  const updateReportStatus = useCallback(
    (id: string, status: ReportStatus, note: string) => {
      const target = reports.find((r) => r.id === id);
      setReports((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                summaryNote: note.trim() ? note.trim() : r.summaryNote,
                reviewer: user?.name ?? r.reviewer,
                updatedAt: formatNowStamp(),
              }
            : r
        )
      );
      if (target) {
        pushActivity({
          actor: user?.name ?? 'Portal User',
          action: `Marked report ${status}`,
          target: target.reportCode,
          category: 'Report',
        });
        notify(`${target.reportCode} updated to ${status}.`);
      }
    },
    [notify, pushActivity, reports, user]
  );

  const value: PortalContextValue = {
    user,
    activePage,
    setActivePage,
    selectedReportId,
    setSelectedReportId,
    selectedFileId,
    setSelectedFileId,
    searchOpen,
    setSearchOpen,
    login,
    logout,
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    emailRecords,
    saveGeneratedEmail,
    channels,
    messages,
    sendMessage,
    markChannelRead,
    files,
    addFile,
    deleteFile,
    submissions,
    submitStructuredData,
    reports,
    updateReportStatus,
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
    activities,
    resetDemoToast,
    notify,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
