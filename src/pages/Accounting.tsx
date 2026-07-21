import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import KPICard from '@/components/ui/KPICard';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { DollarSign, TrendingDown, TrendingUp, Plus, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Transaction } from '@/data/mockData';

const revenueCategories = ['Sales', 'Services', 'Refunds', 'Other'];
const expenseCategories = ['Salaries', 'Rent', 'Utilities', 'Supplies', 'Marketing', 'Travel', 'Other'];

const tooltipStyle = { borderRadius: 12, border: '1px solid hsl(220,13%,91%)', fontSize: 12, background: 'white', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' };

const Accounting: React.FC = () => {
  const { state, dispatch } = useERP();
  const [tab, setTab] = useState<'Revenue' | 'Expense'>('Revenue');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ date: '', description: '', category: 'Sales', amount: 0, reference: '', vendor: '', status: 'Completed' as Transaction['status'] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filterCategory, setFilterCategory] = useState('');

  const revenue = state.transactions.filter(t => t.type === 'Revenue' && (!filterCategory || t.category === filterCategory));
  const expenses = state.transactions.filter(t => t.type === 'Expense' && (!filterCategory || t.category === filterCategory));
  const totalRevenue = state.transactions.filter(t => t.type === 'Revenue').reduce((a, b) => a + b.amount, 0);
  const totalExpenses = state.transactions.filter(t => t.type === 'Expense').reduce((a, b) => a + b.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const monthlyPL = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map(m => {
    const monthMap: Record<string, string> = { Oct: '2025-10', Nov: '2025-11', Dec: '2025-12', Jan: '2026-01', Feb: '2026-02', Mar: '2026-03' };
    const prefix = monthMap[m];
    const rev = state.transactions.filter(t => t.type === 'Revenue' && t.date.startsWith(prefix)).reduce((a, b) => a + b.amount, 0);
    const exp = state.transactions.filter(t => t.type === 'Expense' && t.date.startsWith(prefix)).reduce((a, b) => a + b.amount, 0);
    return { month: m, Revenue: rev, Expenses: exp };
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.description.trim()) e.description = 'Description is required';
    if (form.amount <= 0) e.amount = 'Amount must be positive';
    if (!form.date) e.date = 'Date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = () => {
    if (!validate()) return;
    dispatch({
      type: 'ADD_TRANSACTION',
      payload: { id: `t${Date.now()}`, type: tab, ...form, date: form.date || new Date().toISOString().split('T')[0], amount: Math.abs(form.amount) } as Transaction,
    });
    toast.success(`${tab} entry added`);
    setModalOpen(false);
  };

  const updateForm = (key: string, value: any) => { setForm(prev => ({ ...prev, [key]: value })); if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; }); };

  const baseColumns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'description', label: 'Description', sortable: true, render: (t: Transaction) => <span className="font-medium text-foreground">{t.description}</span> },
    { key: 'category', label: 'Category', sortable: true, render: (t: Transaction) => <span className="text-xs bg-muted px-2 py-0.5 rounded-lg font-medium">{t.category}</span> },
    { key: 'amount', label: 'Amount', sortable: true, render: (t: Transaction) => <span className={`font-semibold ${t.type === 'Revenue' && t.amount >= 0 ? 'text-success' : 'text-destructive'}`}>{t.amount < 0 ? '-' : ''}${Math.abs(t.amount).toLocaleString()}</span> },
  ];

  const revenueColumns = [...baseColumns, { key: 'reference', label: 'Reference', render: (t: Transaction) => t.reference ? <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{t.reference}</span> : '—' }, { key: 'status', label: 'Status', render: (t: Transaction) => <StatusBadge dot variant={t.status === 'Completed' ? 'success' : t.status === 'Pending' ? 'warning' : 'danger'}>{t.status}</StatusBadge> }];
  const expenseColumns = [...baseColumns, { key: 'vendor', label: 'Vendor', render: (t: Transaction) => <span className="text-xs">{t.vendor || '—'}</span> }, revenueColumns[revenueColumns.length - 1]];

  const InputField = ({ label, field, type = 'text', required = false }: { label: string; field: string; type?: string; required?: boolean }) => (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1.5">{label}{required && <span className="text-destructive ml-0.5">*</span>}</label>
      <input type={type} value={(form as any)[field]} onChange={e => updateForm(field, type === 'number' ? Number(e.target.value) : e.target.value)}
        className={`w-full px-3 py-2.5 bg-muted border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 ${errors[field] ? 'border-destructive' : 'border-border'}`} />
      {errors[field] && <p className="text-[11px] text-destructive mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <PageWrapper title="Accounting" subtitle="Revenue, expenses & profit analysis"
      actions={<button onClick={() => { setForm({ date: new Date().toISOString().split('T')[0], description: '', category: tab === 'Revenue' ? 'Sales' : 'Salaries', amount: 0, reference: '', vendor: '', status: 'Completed' }); setErrors({}); setModalOpen(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shadow-sm shadow-primary/25"><Plus size={16} /> Add {tab}</button>}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} icon={TrendingUp} iconColor="text-success" />
        <KPICard title="Total Expenses" value={`$${totalExpenses.toLocaleString()}`} icon={TrendingDown} iconColor="text-destructive" />
        <KPICard title="Net Profit" value={`$${netProfit.toLocaleString()}`} icon={DollarSign} iconColor={netProfit >= 0 ? 'text-success' : 'text-destructive'} />
        <KPICard title="Profit Margin" value={totalRevenue > 0 ? `${((netProfit / totalRevenue) * 100).toFixed(1)}%` : '0%'} icon={Wallet} />
      </div>

      <div className="bg-card rounded-2xl border border-border p-5 card-shadow mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Profit & Loss</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={monthlyPL}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(220,9%,46%)" axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} stroke="hsl(220,9%,46%)" axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => `$${value.toLocaleString()}`} />
            <Legend />
            <Bar dataKey="Revenue" fill="hsl(160,84%,39%)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Expenses" fill="hsl(0,84%,60%)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex gap-2 mb-4">
        {(['Revenue', 'Expense'] as const).map(t => (
          <button key={t} onClick={() => { setTab(t); setFilterCategory(''); }} className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${tab === t ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground hover:bg-border'}`}>{t}</button>
        ))}
      </div>

      <DataTable
        columns={tab === 'Revenue' ? revenueColumns : expenseColumns}
        data={tab === 'Revenue' ? revenue : expenses}
        searchPlaceholder={`Search ${tab.toLowerCase()}...`}
        searchKeys={['description', 'category', 'reference', 'vendor']}
        filters={
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
            <option value="">All Categories</option>
            {(tab === 'Revenue' ? revenueCategories : expenseCategories).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        }
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`Add ${tab} Entry`}>
        <div className="space-y-4">
          <InputField label="Date" field="date" type="date" required />
          <InputField label="Description" field="description" required />
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Category</label>
            <select value={form.category} onChange={e => updateForm('category', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {(tab === 'Revenue' ? revenueCategories : expenseCategories).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <InputField label="Amount" field="amount" type="number" required />
          {tab === 'Expense' && <InputField label="Vendor" field="vendor" />}
          <InputField label="Reference" field="reference" />
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Status</label>
            <select value={form.status} onChange={e => updateForm('status', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {['Completed', 'Pending', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">Cancel</button>
            <button onClick={handleAdd} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 shadow-sm shadow-primary/25">Save Entry</button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default Accounting;
