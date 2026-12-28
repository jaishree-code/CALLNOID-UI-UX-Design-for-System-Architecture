import { AlertTriangle, CheckCircle2, Clock, RefreshCw, WifiOff } from 'lucide-react';

type StatusKind =
  | 'Active'
  | 'On Leave'
  | 'Inactive'
  | 'Passed'
  | 'Flagged'
  | 'In Review'
  | 'Pending Sync'
  | 'Verified'
  | 'Synced'
  | 'Pending Review'
  | 'Connected'
  | 'Delayed'
  | 'Offline'
  | 'Healthy'
  | 'Processing'
  | 'Degraded';

export function StatusText({ status }: { status: StatusKind }) {
  switch (status) {
    case 'Active':
    case 'Passed':
    case 'Verified':
    case 'Synced':
    case 'Connected':
    case 'Healthy':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#4ADE80] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'On Leave':
    case 'In Review':
    case 'Pending Review':
    case 'Delayed':
    case 'Processing':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#E5A232] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Pending Sync':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#9CA6A0] whitespace-nowrap">
          <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Flagged':
    case 'Degraded':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#F06B6B] whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Inactive':
    case 'Offline':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#8C9690] whitespace-nowrap">
          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
  }
}
