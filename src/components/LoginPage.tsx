import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { LOGIN_BIKE_IMAGE } from '../data/seedData';
import type { UserRole } from '../types/portal';
import { BrandMark } from './BrandMark';

export function LoginPage() {
  const { login, employees } = usePortal();

  const [role, setRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('admin@callnoid.com');
  const [password, setPassword] = useState('callnoid-2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setError(null);
    if (nextRole === 'admin') {
      setEmail('admin@callnoid.com');
    } else {
      const firstEmp = employees.find((e) => e.role === 'employee');
      setEmail(firstEmp?.email ?? 'ananya.rao@callnoid.com');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = login(email, password, role);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D0C] text-[#F2F4F3] grid grid-cols-1 lg:grid-cols-12 items-stretch">
      {/* Left Studio Visual Column */}
      <div className="relative hidden lg:flex lg:col-span-7 overflow-hidden bg-[#101312] border-r border-[#232A26]">
        {!imageError ? (
          <img
            src={LOGIN_BIKE_IMAGE}
            alt="CALLNOID matte black electric test motorcycle in dark R&D studio"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#141A17] via-[#0B0D0C] to-[#111914]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0C]/95 via-[#0B0D0C]/35 to-[#0B0D0C]/30" />

        <div className="absolute top-8 left-8">
          <BrandMark />
        </div>

        <div className="absolute bottom-10 left-8 right-10 max-w-xl">
          <h1 className="font-display text-[38px] leading-[1.12] font-semibold tracking-[-0.025em] text-[#F2F4F3]">
            Unified vehicle telemetry and team operations portal.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#B6BEB9] max-w-[52ch]">
            Connect bike sensor pipelines, manage engineering personnel, share diagnostics files, and track product validation reports from one workspace.
          </p>
          <div className="mt-7 pt-6 border-t border-white/10 grid grid-cols-3 gap-6 text-[12px]">
            <div>
              <div className="font-mono text-[18px] font-medium text-[#F2F4F3] tabular-nums">5</div>
              <div className="text-[#9CA6A0] mt-0.5">Active Test Bikes</div>
            </div>
            <div>
              <div className="font-mono text-[18px] font-medium text-[#F2F4F3] tabular-nums">200 Hz</div>
              <div className="text-[#9CA6A0] mt-0.5">CAN-FD Stream Rate</div>
            </div>
            <div>
              <div className="font-mono text-[18px] font-medium text-[#4ADE80] tabular-nums">95.4%</div>
              <div className="text-[#9CA6A0] mt-0.5">Q4 Batch Pass Rate</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Column */}
      <div className="lg:col-span-5 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-14 bg-[#0B0D0C]">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <span className="text-[12px] text-[#6C7670]">Enterprise Access</span>
        </div>

        <div className="w-full max-w-[400px] mx-auto my-12">
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">
            Sign in to portal
          </h2>
          <p className="mt-2 text-[14px] text-[#9CA6A0]">
            Select your access role and authenticate with your CALLNOID email ID.
          </p>

          {/* Role Toggle */}
          <div
            className="mt-7 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#151917] border border-[#232A26]"
            role="tablist"
            aria-label="Select authentication role"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'admin'}
              onClick={() => handleRoleChange('admin')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap ${
                role === 'admin'
                  ? 'bg-[#212724] text-[#F2F4F3] border border-[#2F3833]'
                  : 'text-[#8C9690] hover:text-[#F2F4F3] border border-transparent'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'employee'}
              onClick={() => handleRoleChange('employee')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap ${
                role === 'employee'
                  ? 'bg-[#212724] text-[#F2F4F3] border border-[#2F3833]'
                  : 'text-[#8C9690] hover:text-[#F2F4F3] border border-transparent'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Employee</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-[13px] font-medium text-[#C8D0CB] mb-1.5">
                Email ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6C7670] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  placeholder={role === 'admin' ? 'admin@callnoid.com' : 'name@callnoid.com'}
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#151917] border border-[#232A26] text-[14px] text-[#F2F4F3] placeholder-[#5A645E] font-mono focus:outline-none focus:border-[#22C55E] transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-[13px] font-medium text-[#C8D0CB] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6C7670] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-10 pr-11 rounded-lg bg-[#151917] border border-[#232A26] text-[14px] text-[#F2F4F3] placeholder-[#5A645E] focus:outline-none focus:border-[#22C55E] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6C7670] hover:text-[#F2F4F3] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="px-3.5 py-2.5 rounded-lg bg-[#2B1717] border border-[#5B2929] text-[13px] text-[#F6A6A6]" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[14px] font-semibold transition-colors whitespace-nowrap"
            >
              <span>Log in as {role === 'admin' ? 'Admin' : 'Employee'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </form>

          {/* Role permissions summary */}
          <div className="mt-7 pt-6 border-t border-[#232A26] space-y-2 text-[12px] text-[#8C9690]">
            <div className="text-[#C8D0CB] font-medium">
              {role === 'admin' ? 'Admin permissions' : 'Employee permissions'}
            </div>
            <p className="leading-relaxed">
              {role === 'admin'
                ? 'Full access to Admin Dashboard, Employee Add / Edit, Generate Email ID, Bike Hardware / Sensors, and all Employee modules.'
                : 'Access to Employee Dashboard, Team Chat, File Upload, Data Upload, Search File, Check Report, Check Product Analysis, and live sensor view.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#6C7670]">
              <span>Demo Admin: admin@callnoid.com</span>
              <span aria-hidden="true">·</span>
              <span>Demo Employee: ananya.rao@callnoid.com</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[12px] text-[#6C7670]">
          <span>© 2026 CALLNOID.com</span>
          <span>Automotive Telemetry Systems</span>
        </div>
      </div>
    </div>
  );
}
