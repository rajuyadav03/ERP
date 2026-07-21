import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import { Download, TrendingUp, Package, DollarSign, Users } from 'lucide-react';
import { toast } from 'sonner';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { monthlyRevenueExpenses, salesByCategory, topProducts } from '@/data/mockData';

const COLORS = ['hsl(239,84%,67%)', 'hsl(160,84%,39%)', 'hsl(38,92%,50%)', 'hsl(0,84%,60%)', 'hsl(280,67%,55%)', 'hsl(217,91%,60%)'];
const tooltipStyle = { borderRadius: 10, border: '1px solid hsl(220,13%,91%)', fontSize: 11, background: 'white', boxShadow: '0 8px 20px -4px rgba(0,0,0,0.1)', padding: '8px 12px' };

const tabConfig = [
  { label: 'Sales', icon: TrendingUp },
  { label: 'Inventory', icon: Package },
  { label: 'Financial', icon: DollarSign },
  { label: 'HR', icon: Users },
];

const Reports: React.FC = () => {
  const { state } = useERP();
  const [activeTab, setActiveTab] = useState(0);

  const exportCSV = (name: string, headers: string[], rows: string[]) => {
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${name}.csv`; a.click();
    toast.success(`${name} exported`);
  };

  const ordersByStatus = [
    { name: 'Pending', value: state.salesOrders.filter(o => o.status === 'Pending').length, fill: COLORS[2] },
    { name: 'Processing', value: state.salesOrders.filter(o => o.status === 'Processing').length, fill: COLORS[0] },
    { name: 'Shipped', value: state.salesOrders.filter(o => o.status === 'Shipped').length, fill: COLORS[4] },
    { name: 'Delivered', value: state.salesOrders.filter(o => o.status === 'Delivered').length, fill: COLORS[1] },
    { name: 'Cancelled', value: state.salesOrders.filter(o => o.status === 'Cancelled').length, fill: COLORS[3] },
  ];

  const departments = ['HR', 'Finance', 'Sales', 'Operations', 'IT', 'Management'];
  const deptData = departments.map(d => ({ name: d, value: state.employees.filter(e => e.department === d && e.status === 'Active').length }));
  const lowStockItems = state.products.filter(p => p.stock <= p.minStockLevel);

  const stockByCategory = ['Electronics', 'Clothing', 'Food & Beverage', 'Office Supplies', 'Machinery'].map(cat => ({
    name: cat.length > 12 ? cat.substring(0, 10) + '…' : cat,
    value: state.products.filter(p => p.category === cat).reduce((a, b) => a + b.stock * b.price, 0),
  }));

  const expenseBreakdown = ['Salaries', 'Rent', 'Utilities', 'Supplies', 'Marketing', 'Travel', 'Other'].map((cat, i) => ({
    name: cat, value: state.transactions.filter(t => t.type === 'Expense' && t.category === cat).reduce((a, b) => a + b.amount, 0), fill: COLORS[i % COLORS.length],
  })).filter(e => e.value > 0);

  const totalRev = state.transactions.filter(t => t.type === 'Revenue').reduce((a, b) => a + b.amount, 0);
  const totalExp = state.transactions.filter(t => t.type === 'Expense').reduce((a, b) => a + b.amount, 0);

  return (
    <PageWrapper title="Reports" subtitle="Business analytics & insights">
      <div className="flex gap-1.5 mb-6 flex-wrap">
        {tabConfig.map((tab, i) => (
          <button key={tab.label} onClick={() => setActiveTab(i)}
            className={`flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-xl transition-all ${activeTab === i ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground hover:bg-border hover:text-foreground'}`}
            style={activeTab === i ? { boxShadow: '0 2px 8px hsl(239 84% 67% / 0.2)' } : undefined}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 0 && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => exportCSV('sales-report', ['Order ID,Customer,Date,Total,Status'], state.salesOrders.map(o => `${o.id},${o.customerName},${o.date},${o.total},${o.status}`))}
              className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors"><Download size={13} /> Export CSV</button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Revenue Trend</h3>
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={monthlyRevenueExpenses}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(160,84%,39%)" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Orders by Status</h3>
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={ordersByStatus} cx="50%" cy="50%" outerRadius={85} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false} style={{ fontSize: 10 }}>
                    {ordersByStatus.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card-elevated p-5 lg:col-span-2">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Top Products</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} width={120} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="sales" fill="hsl(239,84%,67%)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => exportCSV('inventory-report', ['Product,SKU,Stock,Min,Status'], state.products.map(p => `${p.name},${p.sku},${p.stock},${p.minStockLevel},${p.status}`))}
              className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors"><Download size={13} /> Export CSV</button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Stock Value by Category</h3>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={stockByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => `$${value.toLocaleString()}`} />
                  <Bar dataKey="value" fill="hsl(239,84%,67%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Low Stock Items ({lowStockItems.length})</h3>
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {lowStockItems.length === 0 ? <p className="text-[12px] text-muted-foreground py-4 text-center">All stock healthy ✅</p> : (
                  lowStockItems.map(p => (
                    <div key={p.id} className="flex items-center justify-between text-[12px] py-2 border-b border-border/50 last:border-0">
                      <span className="flex items-center gap-1.5">{p.emoji} {p.name}</span>
                      <span className="text-destructive font-semibold">{p.stock} / {p.minStockLevel}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 2 && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => exportCSV('financial-report', ['Date,Description,Type,Category,Amount'], state.transactions.map(t => `${t.date},${t.description},${t.type},${t.category},${t.amount}`))}
              className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors"><Download size={13} /> Export CSV</button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Revenue vs Expenses</h3>
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={monthlyRevenueExpenses}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(160,84%,39%)" fill="hsl(160,84%,39%)" fillOpacity={0.12} strokeWidth={2} />
                  <Area type="monotone" dataKey="expenses" stroke="hsl(0,84%,60%)" fill="hsl(0,84%,60%)" fillOpacity={0.08} strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Expense Breakdown</h3>
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={expenseBreakdown} cx="50%" cy="50%" outerRadius={85} dataKey="value" label={({ name }) => name} labelLine={false} style={{ fontSize: 9 }}>
                    {expenseBreakdown.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => `$${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card-elevated p-5 lg:col-span-2">
              <h3 className="text-[13px] font-bold text-foreground mb-4">P&L Summary</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-success/5 rounded-xl border border-success/10">
                  <p className="text-[11px] text-muted-foreground font-medium mb-1">Total Revenue</p>
                  <p className="text-2xl font-extrabold text-success">${totalRev.toLocaleString()}</p>
                </div>
                <div className="text-center p-4 bg-destructive/5 rounded-xl border border-destructive/10">
                  <p className="text-[11px] text-muted-foreground font-medium mb-1">Total Expenses</p>
                  <p className="text-2xl font-extrabold text-destructive">${totalExp.toLocaleString()}</p>
                </div>
                <div className="text-center p-4 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-[11px] text-muted-foreground font-medium mb-1">Net Profit</p>
                  <p className="text-2xl font-extrabold text-foreground">${(totalRev - totalExp).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 3 && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => exportCSV('hr-report', ['Name,Department,Position,Salary,Status'], state.employees.map(e => `${e.name},${e.department},${e.position},${e.salary},${e.status}`))}
              className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors"><Download size={13} /> Export CSV</button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Headcount by Department</h3>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(220,9%,60%)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" fill="hsl(239,84%,67%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card-elevated p-5">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Salary Distribution</h3>
              <div className="space-y-2.5">
                {departments.map((dept, i) => {
                  const emps = state.employees.filter(e => e.department === dept && e.status === 'Active');
                  const avg = emps.length > 0 ? emps.reduce((a, b) => a + b.salary, 0) / emps.length : 0;
                  const maxAvg = 120000;
                  return (
                    <div key={dept}>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-foreground font-medium">{dept}</span>
                        <span className="text-muted-foreground">${Math.round(avg).toLocaleString()}</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(avg / maxAvg) * 100}%`, background: COLORS[i % COLORS.length] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="card-elevated p-5 lg:col-span-2">
              <h3 className="text-[13px] font-bold text-foreground mb-4">Recent Hires (2026)</h3>
              <div className="space-y-1.5">
                {state.employees.filter(e => e.joinDate.startsWith('2026')).length === 0 ? (
                  <p className="text-[12px] text-muted-foreground py-4 text-center">No new hires this year</p>
                ) : (
                  state.employees.filter(e => e.joinDate.startsWith('2026')).map(e => (
                    <div key={e.id} className="flex items-center justify-between text-[12px] py-2 border-b border-border/50 last:border-0">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[9px] font-bold">{e.initials}</div>
                        <span className="font-medium text-foreground">{e.name}</span>
                      </div>
                      <span className="text-muted-foreground">{e.department} · {e.joinDate}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
};

export default Reports;
