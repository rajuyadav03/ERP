import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import KPICard from '@/components/ui/KPICard';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { Plus, Edit, Trash2, Eye, Users, DollarSign, Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import type { Employee } from '@/data/mockData';

const departments = ['HR', 'Finance', 'Sales', 'Operations', 'IT', 'Management'];
const COLORS = ['hsl(239,84%,67%)', 'hsl(160,84%,39%)', 'hsl(38,92%,50%)', 'hsl(0,84%,60%)', 'hsl(280,67%,55%)', 'hsl(200,70%,50%)'];

const emptyEmployee: Omit<Employee, 'id' | 'initials'> = {
  name: '', email: '', phone: '', department: 'Sales', position: '',
  salary: 50000, joinDate: '', employmentType: 'Full-time', manager: '', status: 'Active',
};

const HR: React.FC = () => {
  const { state, dispatch } = useERP();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState(emptyEmployee);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [detailEmployee, setDetailEmployee] = useState<Employee | null>(null);
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = state.employees.filter(e => (!filterDept || e.department === filterDept) && (!filterStatus || e.status === filterStatus));
  const deptData = departments.map(d => ({ name: d, value: state.employees.filter(e => e.department === d && e.status === 'Active').length }));
  const totalSalary = state.employees.filter(e => e.status === 'Active').reduce((a, e) => a + e.salary, 0);
  const avgSalary = state.employees.filter(e => e.status === 'Active').length > 0 ? totalSalary / state.employees.filter(e => e.status === 'Active').length : 0;

  // Salary by department for chart
  const salaryByDept = departments.map((d, i) => {
    const emps = state.employees.filter(e => e.department === d && e.status === 'Active');
    return { name: d, avg: emps.length > 0 ? Math.round(emps.reduce((a, e) => a + e.salary, 0) / emps.length) : 0, fill: COLORS[i] };
  });

  const openAdd = () => { setForm({ ...emptyEmployee, joinDate: new Date().toISOString().split('T')[0] }); setEditing(null); setErrors({}); setModalOpen(true); };
  const openEdit = (e: Employee) => { setForm(e); setEditing(e); setErrors({}); setModalOpen(true); };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    if (!form.position.trim()) e.position = 'Position is required';
    if (form.salary <= 0) e.salary = 'Salary must be positive';
    if (!form.joinDate) e.joinDate = 'Join date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const initials = form.name.split(' ').map(n => n[0]).join('');
    if (editing) { dispatch({ type: 'UPDATE_EMPLOYEE', payload: { ...editing, ...form, initials } }); toast.success('Employee updated'); }
    else { dispatch({ type: 'ADD_EMPLOYEE', payload: { ...form, id: `e${Date.now()}`, initials } as Employee }); toast.success('Employee added'); }
    setModalOpen(false);
  };

  const handleDelete = () => { if (deleteId) { dispatch({ type: 'DELETE_EMPLOYEE', payload: deleteId }); toast.success('Employee removed'); setDeleteId(null); } };
  const updateForm = (key: string, value: any) => { setForm(prev => ({ ...prev, [key]: value })); if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; }); };

  const columns = [
    { key: 'name', label: 'Employee', sortable: true, render: (e: Employee) => (
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">{e.initials}</div>
        <div>
          <span className="font-medium text-foreground">{e.name}</span>
          <p className="text-[11px] text-muted-foreground">{e.position}</p>
        </div>
      </div>
    )},
    { key: 'department', label: 'Department', sortable: true, render: (e: Employee) => <span className="text-xs bg-muted px-2 py-0.5 rounded-lg font-medium">{e.department}</span> },
    { key: 'email', label: 'Email', render: (e: Employee) => <span className="text-xs">{e.email}</span> },
    { key: 'salary', label: 'Salary', sortable: true, render: (e: Employee) => <span className="font-semibold">${e.salary.toLocaleString()}</span> },
    { key: 'employmentType', label: 'Type', render: (e: Employee) => <span className="text-xs text-muted-foreground">{e.employmentType}</span> },
    { key: 'joinDate', label: 'Joined', sortable: true },
    { key: 'status', label: 'Status', render: (e: Employee) => (
      <StatusBadge dot variant={e.status === 'Active' ? 'success' : e.status === 'On Leave' ? 'warning' : 'danger'}>{e.status}</StatusBadge>
    )},
    { key: 'actions', label: '', render: (e: Employee) => (
      <div className="flex items-center gap-0.5">
        <button onClick={() => setDetailEmployee(e)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Eye size={15} /></button>
        <button onClick={() => openEdit(e)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit size={15} /></button>
        <button onClick={() => setDeleteId(e.id)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  const InputField = ({ label, field, type = 'text', required = false }: { label: string; field: string; type?: string; required?: boolean }) => (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1.5">{label}{required && <span className="text-destructive ml-0.5">*</span>}</label>
      <input type={type} value={(form as any)[field]} onChange={e => updateForm(field, type === 'number' ? Number(e.target.value) : e.target.value)}
        className={`w-full px-3 py-2.5 bg-muted border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 ${errors[field] ? 'border-destructive' : 'border-border'}`} />
      {errors[field] && <p className="text-[11px] text-destructive mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <PageWrapper title="Human Resources" subtitle={`${state.employees.filter(e => e.status === 'Active').length} active · ${state.employees.filter(e => e.status === 'On Leave').length} on leave`}
      actions={<button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shadow-sm shadow-primary/25"><Plus size={16} /> Add Employee</button>}
    >
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Employees" value={String(state.employees.length)} icon={Users} iconColor="text-primary" />
        <KPICard title="Active" value={String(state.employees.filter(e => e.status === 'Active').length)} icon={Users} iconColor="text-success" />
        <KPICard title="Monthly Payroll" value={`$${totalSalary.toLocaleString()}`} icon={DollarSign} iconColor="text-warning" />
        <KPICard title="Avg Salary" value={`$${Math.round(avgSalary).toLocaleString()}`} icon={Briefcase} iconColor="text-primary" />
      </div>

      {/* Department cards */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
        {deptData.map((d, i) => (
          <button key={d.name} onClick={() => setFilterDept(filterDept === d.name ? '' : d.name)}
            className={`bg-card rounded-xl border p-3 card-shadow text-center transition-all hover:card-shadow-hover ${filterDept === d.name ? 'border-primary ring-2 ring-primary/20' : 'border-border'}`}>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{d.name}</p>
            <p className="text-xl font-bold text-foreground mt-0.5">{d.value}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2">
          <DataTable columns={columns} data={filtered} searchPlaceholder="Search employees..." searchKeys={['name', 'email', 'department', 'position']}
            filters={
              <>
                <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
                  <option value="">All Departments</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
                  <option value="">All Statuses</option>
                  {['Active', 'On Leave', 'Terminated'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </>
            }
          />
        </div>
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border p-5 card-shadow">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Headcount</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={deptData.filter(d => d.value > 0)} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card rounded-2xl border border-border p-5 card-shadow">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Avg Salary by Dept</h3>
            <div className="space-y-2">
              {salaryByDept.filter(d => d.avg > 0).map(d => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="text-foreground font-medium">{d.name}</span>
                  <span className="text-muted-foreground">${d.avg.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Employee' : 'Add Employee'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Full Name" field="name" required />
          <InputField label="Email" field="email" type="email" required />
          <InputField label="Phone" field="phone" />
          <InputField label="Position" field="position" required />
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Department</label>
            <select value={form.department} onChange={e => updateForm('department', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <InputField label="Salary" field="salary" type="number" required />
          <InputField label="Join Date" field="joinDate" type="date" required />
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Employment Type</label>
            <select value={form.employmentType} onChange={e => updateForm('employmentType', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {['Full-time', 'Part-time', 'Contract'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Status</label>
            <select value={form.status} onChange={e => updateForm('status', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {['Active', 'On Leave', 'Terminated'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Manager</label>
            <select value={form.manager} onChange={e => updateForm('manager', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              <option value="">No manager</option>
              {state.employees.filter(e => e.status === 'Active' && e.id !== editing?.id).map(e => <option key={e.id} value={e.name}>{e.name} — {e.position}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 shadow-sm shadow-primary/25">{editing ? 'Update' : 'Add'} Employee</button>
        </div>
      </Modal>

      <Modal open={!!detailEmployee} onClose={() => setDetailEmployee(null)} title="Employee Profile" maxWidth="max-w-xl">
        {detailEmployee && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">{detailEmployee.initials}</div>
              <div>
                <h3 className="text-lg font-bold text-foreground">{detailEmployee.name}</h3>
                <p className="text-sm text-muted-foreground">{detailEmployee.position} · {detailEmployee.department}</p>
                <StatusBadge dot variant={detailEmployee.status === 'Active' ? 'success' : detailEmployee.status === 'On Leave' ? 'warning' : 'danger'} className="mt-1">{detailEmployee.status}</StatusBadge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Email', detailEmployee.email], ['Phone', detailEmployee.phone],
                ['Salary', `$${detailEmployee.salary.toLocaleString()}/yr`], ['Joined', detailEmployee.joinDate],
                ['Type', detailEmployee.employmentType], ['Manager', detailEmployee.manager || '—'],
              ].map(([l, v]) => (
                <div key={l}><span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block">{l}</span><span className="text-foreground font-medium">{v}</span></div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Remove Employee">
        <div className="text-center py-4">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3"><Trash2 size={20} className="text-destructive" /></div>
          <p className="text-sm text-foreground font-medium mb-1">Remove this employee?</p>
          <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
        </div>
        <div className="flex justify-center gap-2 mt-4">
          <button onClick={() => setDeleteId(null)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">Cancel</button>
          <button onClick={handleDelete} className="px-5 py-2.5 text-sm font-semibold bg-destructive text-destructive-foreground rounded-xl hover:opacity-90">Remove</button>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default HR;
