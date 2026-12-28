export type UserRole = 'admin' | 'employee';

export type PageId =
  | 'admin-dashboard'
  | 'employee-manage'
  | 'generate-email'
  | 'employee-dashboard'
  | 'team-chat'
  | 'file-upload'
  | 'data-upload'
  | 'search-file'
  | 'check-report'
  | 'product-analysis'
  | 'hardware-monitoring';

export type EmployeeStatus = 'Active' | 'On Leave' | 'Inactive';

export type Department =
  | 'Powertrain Engineering'
  | 'Hardware & Sensors'
  | 'Diagnostics & QA'
  | 'Firmware Systems'
  | 'Fleet Operations'
  | 'Administration';

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: UserRole;
  title: string;
  department: Department;
  location: string;
  phone: string;
  status: EmployeeStatus;
  joinedDate: string;
  emailGeneratedAt?: string;
}

export interface GeneratedEmailRecord {
  id: string;
  employeeId?: string;
  employeeName: string;
  department: Department;
  pattern: string;
  generatedEmail: string;
  createdBy: string;
  createdAt: string;
  assigned: boolean;
}

export interface ChatChannel {
  id: string;
  name: string;
  kind: 'channel' | 'dm';
  description: string;
  memberCount?: number;
  roleLabel?: string;
  unread: number;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderName: string;
  senderEmail: string;
  senderRole: UserRole;
  content: string;
  timestamp: string;
  dateGroup: string;
  attachment?: {
    name: string;
    sizeLabel: string;
    fileId?: string;
  };
}

export type FileCategory =
  | 'Telemetry Log'
  | 'Firmware'
  | 'CAD / Spec'
  | 'QA Report'
  | 'Calibration';

export interface PortalFile {
  id: string;
  name: string;
  extension: string;
  category: FileCategory;
  sizeBytes: number;
  sizeLabel: string;
  uploadedBy: string;
  uploadedAt: string;
  bikeUnit?: string;
  batchCode?: string;
  description: string;
  status: 'Verified' | 'Synced' | 'Pending Review';
  objectUrl?: string;
}

export interface DataSubmission {
  id: string;
  bikeUnit: string;
  batchCode: string;
  sensorCluster: string;
  cycleCount: number;
  ambientTempC: number;
  peakTorqueNm: number;
  batteryVoltageV: number;
  cellMaxTempC: number;
  brakePressureBar: number;
  submittedBy: string;
  submittedAt: string;
  notes: string;
  source: 'Manual Form' | 'CSV Import' | 'Auto Fetch';
}

export type ReportStatus = 'Passed' | 'Flagged' | 'In Review' | 'Pending Sync';

export interface CheckReport {
  id: string;
  reportCode: string;
  title: string;
  bikeUnit: string;
  batchCode: string;
  subsystem: 'Powertrain' | 'Battery / BMS' | 'Braking' | 'Chassis / IMU' | 'CAN Telemetry';
  source: 'Server Data Pipeline' | 'Data Upload';
  status: ReportStatus;
  updatedAt: string;
  reviewer: string;
  summaryNote: string;
  metrics: {
    label: string;
    measured: string;
    threshold: string;
    inSpec: boolean;
  }[];
}

export interface SensorNode {
  id: string;
  name: string;
  bikeUnit: string;
  busProtocol: string;
  sampleRateHz: number;
  signalStrengthPct: number;
  status: 'Connected' | 'Delayed' | 'Offline';
  lastReading: string;
  lastHeartbeat: string;
}

export interface TelemetryPoint {
  time: string;
  rpm: number;
  torqueNm: number;
  batteryTempC: number;
  packVoltageV: number;
  brakeBar: number;
  leanAngleDeg: number;
}

export interface PipelineStage {
  id: string;
  name: string;
  detail: string;
  status: 'Healthy' | 'Processing' | 'Degraded';
  throughputPerMin: number;
  latencyMs: number;
  queuedCount: number;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  category: 'Employee' | 'Email' | 'File' | 'Data' | 'Report' | 'Hardware';
  timestamp: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  department: Department;
}
