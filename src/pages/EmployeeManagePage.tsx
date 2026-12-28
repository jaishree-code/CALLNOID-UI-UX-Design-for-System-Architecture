import { useMemo, useState, type FormEvent } from 'react';
import { MailPlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { StatusText } from '../components/StatusText';
import { usePortal } from '../context/PortalContext';
import type { Department, Employee, EmployeeStatus, UserRole } from '../types/portal';

const DEPARTMENTS: Department[] = [
  'Powertrain Engineering',
  'Hardware & Sensors',
  'Diagnostics & QA',
  'Firmware Systems',
  'Fleet Operations',
  'Administration',
];

const STATUSES: EmployeeStatus[] = ['Active', 'On Leave', 'Inactive'];

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  title: string;
  department: Department;
  location: string;
  phone: string;
  status: EmployeeStatus;
  joinedDate: string;
}

const EMPTY_FORM: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'employee',
  title: '',
  department: 'Hardware & Sensors',
  location: 'Bengaluru R&D',
  phone: '',
  status: 'Active',
  joinedDate: new Date().toISOString().slice(0, 10),
};

export function EmployeeManagePage() {
  const { employees, addEmployee, updateEmployee, deleteEmployee, setActivePage } = usePortal();

  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<'All' | Department>('All');
  const [roleFilter, setRoleFilter] = useState<'All' | UserRole>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((e) => {
      if (deptFilter !== 'All' && e.department !== deptFilter) return false;
      if (roleFilter !== 'All' && e.role !== roleFilter) return false;
      if (!q) return true;
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.employeeCode.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
      );
    });
  }, [deptFilter, employees, query, roleFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      role: emp.role,
      title: emp.title,
      department: emp.department,
      location: emp.location,
      phone: emp.phone,
      status: emp.status,
      joinedDate: emp.joinedDate,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.title.trim()) {
      setFormError('First name, last name, and job title are required.');
      return;
    }
    const emailVal = form.email.trim().toLowerCase();
    if (!emailVal || !emailVal.includes('@')) {
      setFormError('Enter a valid CALLNOID email address (or use Generate Email ID).');
      return;
    }

    if (editing) {
      updateEmployee(editing.id, { ...form, email: emailVal });
    } else {
      addEmployee({ ...form, email: emailVal });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#F2F4F3]">
            Employee Add / Edit
          </h2>
          <p className="mt-1 text-[14px] text-[#9CA6A0]">
            Add new team members, update roles and departments, or manage account status.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('generate-email')}
            className="h-9 px-3.5 rounded-lg border border-[#2B332E] bg-[#151917] hover:bg-[#1C221F] text-[13px] font-medium text-[#E3E8E5] flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <MailPlus className="w-4 h-4" />
            <span>Generate Email ID</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="h-9 px-3.5 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6C7670] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, code, email, or location..."
            className="w-full h-10 pl-10 pr-3 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#F2F4F3] placeholder-[#5F6963] focus:outline-none focus:border-[#22C55E]"
          />
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value as 'All' | Department)}
          className="h-10 px-3 rounded-lg bg-[#151917] border border-[#232A26] text-[13px] text-[#E3E8E5] focus:outline-none focus:border-[#22C55E]"
          aria-label="Filter by department"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#151917] border border-[#232A26] shrink-0">
          {(['All', 'admin', 'employee'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-medium capitalize transition-colors whitespace-nowrap ${
                roleFilter === r ? 'bg-[#232A26] text-[#F2F4F3]' : 'text-[#8C9690] hover:text-[#F2F4F3]'
              }`}
            >
              {r === 'All' ? 'All Roles' : r}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-[#151917] border border-[#232A26] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232A26] text-[11px] font-medium text-[#6C7670]">
                <th className="py-3 px-5">Code</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2421] text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-5 text-center">
                    <p className="text-[14px] text-[#F2F4F3]">No matching employees found</p>
                    <p className="text-[12px] text-[#6C7670] mt-1">Adjust your filters or add a new team member.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#191F1C] transition-colors">
                    <td className="py-3.5 px-5 font-mono text-[12px] text-[#8C9690] tabular-nums whitespace-nowrap">
                      {emp.employeeCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#F2F4F3]">{emp.fullName}</div>
                      <div className="font-mono text-[11px] text-[#6C7670]">{emp.email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#A6B0AA]">
                      <div>{emp.department}</div>
                      <div className="text-[11px] text-[#6C7670]">{emp.title}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#C8D0CB] capitalize whitespace-nowrap">{emp.role}</td>
                    <td className="py-3.5 px-4 text-[#9CA6A0] whitespace-nowrap">{emp.location}</td>
                    <td className="py-3.5 px-4">
                      <StatusText status={emp.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {confirmDeleteId === emp.id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              deleteEmployee(emp.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-[12px] font-medium text-[#F06B6B] hover:underline"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[12px] text-[#8C9690] hover:text-[#F2F4F3]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(emp)}
                            className="p-1.5 rounded-md text-[#8C9690] hover:text-[#F2F4F3] hover:bg-[#232A26] transition-colors"
                            aria-label={`Edit ${emp.fullName}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(emp.id)}
                            className="p-1.5 rounded-md text-[#8C9690] hover:text-[#F06B6B] hover:bg-[#2B1717] transition-colors"
                            aria-label={`Delete ${emp.fullName}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Employee' : 'Add Employee'}
        >
          <div
            className="w-full max-w-xl rounded-xl bg-[#151917] border border-[#2B332E] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#232A26] flex items-center justify-between">
              <div>
                <h3 className="font-display text-[16px] font-semibold text-[#F2F4F3]">
                  {editing ? `Edit ${editing.fullName}` : 'Add New Employee'}
                </h3>
                <p className="text-[12px] text-[#6C7670] mt-0.5">
                  {editing ? `Employee code ${editing.employeeCode}` : 'Creates a portal profile and directory entry'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-md text-[#6C7670] hover:text-[#F2F4F3] hover:bg-[#232A26]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                    placeholder="Siddharth"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                    placeholder="Deshmukh"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Corporate Email ID</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] font-mono text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                    placeholder="s.deshmukh@callnoid.com"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Job Title</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                    placeholder="Chassis Test Engineer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Department</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value as Department })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                  >
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as EmployeeStatus })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                    placeholder="Bengaluru R&D"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#A6B0AA] mb-1.5">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#0E1110] border border-[#232A26] text-[13px] font-mono text-[#F2F4F3] focus:outline-none focus:border-[#22C55E]"
                    placeholder="+91 80 4129 8890"
                  />
                </div>
              </div>

              {formError && (
                <div className="px-3 py-2 rounded-lg bg-[#2B1717] border border-[#5B2929] text-[12px] text-[#F6A6A6]" role="alert">
                  {formError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#232A26]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-[#2B332E] text-[13px] font-medium text-[#C8D0CB] hover:bg-[#1E2421] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#22C55E] hover:bg-[#1EB054] text-[#07110B] text-[13px] font-semibold transition-colors"
                >
                  {editing ? 'Save Changes' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
