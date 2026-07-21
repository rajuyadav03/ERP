import React from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import KPICard from '@/components/ui/KPICard';
import StatusBadge from '@/components/ui/StatusBadge';
import { DollarSign, TrendingDown, ShoppingCart, Users, Plus, Package, UserPlus, AlertTriangle, ArrowUpRight, Clock, Activity } from 'lucide-react';
import { AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { monthlyRevenueExpenses, salesByCategory, monthlyOrders, topProducts } from '@/data/mockData';
import { useNavigate } from 'react-router-dom';

const formatCurrency = (n: number) => '$' + n.toLocaleString();

const CHART_COLORS = {
  grid: 'hsl(220,13%,91%)',
  axis: 'hsl(220,9%,60%)',
  primary: 'hsl(239,84%,67%)',
  success: 'hsl(160,84%,39%)',
  danger: 'hsl(0,84%,60%)',
  warning: 'hsl(38,92%,50%)',
  purple: 'hsl(280,67%,55%)',
};

const tooltipStyle = {
  borderRadius: 10,
  border: '1px solid hsl(220,13%,91%)',
  fontSize: 11,
  background: 'white',
  boxShadow: '0 8px 20px -4px rgba(0,0,0,0.1)',
  padding: '8px 12px',
};

const Dashboard: React.FC = () => {
  const { state } = useERP();
  const navigate = useNavigate();

  const totalRevenue = state.transactions.filter(t => t.type === 'Revenue').reduce((a, b) => a + b.amount, 0);
  const totalExpenses = state.transactions.filter(t => t.type === 'Expense').reduce((a, b) => a + b.amount, 0);
  const activeOrders = state.salesOrders.filter(o => ['Pending', 'Processing', 'Shipped'].includes(o.status)).length;
  const activeEmployees = state.employees.filter(e => e.status === 'Active').length;
  const lowStockProducts = state.products.filter(p => p.stock <= p.minStockLevel && p.stock > 0);
  const outOfStock = state.products.filter(p => p.stock === 0);
  const recentOrders = [...state.salesOrders].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const recentActivity = [
    ...state.stockMovements.map(m => ({ type: m.type === 'Add' ? 'success' : 'warning', msg: `${m.productName}: ${m.type} ${m.quantity} units`, date: m.date })),
    ...state.transactions.slice(0, 4).map(t => ({ type: t.type === 'Revenue' ? 'success' : 'danger', msg: t.description, date: t.date })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <PageWrapper title="Dashboard" subtitle="Welcome back! Here's your business overview.">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 stagger-children">
        <KPICard title="Total Revenue" value={formatCurrency(totalRevenue)} change="+12.5% from last month" trend="up" icon={DollarSign} iconColor="text-success" />
        <KPICard title="Total Expenses" value={formatCurrency(totalExpenses)} change="+3.2% from last month" trend="down" icon={TrendingDown} iconColor="text-destructive" />
        <KPICard title="Active Orders" value={String(activeOrders)} change={`${state.salesOrders.filter(o => o.status === 'Pending').length} pending`} icon={ShoppingCart} iconColor="text-primary" />
        <KPICard title="Employees" value={String(activeEmployees)} subtitle={`${state.employees.filter(e => e.status === 'On Leave').length} on leave`} icon={Users} iconColor="text-info" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[13px] font-bold text-foreground">Revenue vs Expenses</h3>
            <span className="text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyRevenueExpenses}>
              <defs>
                <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.success} stopOpacity={0.15}/>
                  <stop offset="95%" stopColor={CHART_COLORS.success} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gradExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.danger} stopOpacity={0.1}/>
                  <stop offset="95%" stopColor={CHART_COLORS.danger} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`$${value.toLocaleString()}`, '']} />
              <Area type="monotone" dataKey="revenue" stroke={CHART_COLORS.success} fill="url(#gradRevenue)" strokeWidth={2} name="Revenue" />
              <Area type="monotone" dataKey="expenses" stroke={CHART_COLORS.danger} fill="url(#gradExpenses)" strokeWidth={1.5} name="Expenses" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card-elevated p-5">
          <h3 className="text-[13px] font-bold text-foreground mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={salesByCategory} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4} label={({ name, value }) => `${name} ${value}%`} labelLine={false} style={{ fontSize: 10 }}>
                {salesByCategory.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="card-elevated p-5">
          <h3 className="text-[13px] font-bold text-foreground mb-4">Monthly Orders</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyOrders}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="orders" fill={CHART_COLORS.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-elevated p-5">
          <h3 className="text-[13px] font-bold text-foreground mb-4">Top Products by Sales</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: CHART_COLORS.axis }} width={100} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="sales" fill={CHART_COLORS.success} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Quick Actions */}
        <div className="card-elevated p-5">
          <h3 className="text-[13px] font-bold text-foreground mb-3 flex items-center gap-2">
            <Plus size={14} className="text-primary" /> Quick Actions
          </h3>
          <div className="space-y-1.5">
            {[
              { label: 'New Sales Order', icon: ShoppingCart, path: '/sales', color: 'text-primary' },
              { label: 'Add Product', icon: Package, path: '/products', color: 'text-success' },
              { label: 'Add Customer', icon: UserPlus, path: '/customers', color: 'text-warning' },
            ].map(action => (
              <button key={action.label} onClick={() => navigate(action.path)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-muted/40 hover:bg-muted border border-transparent hover:border-border transition-all text-[13px] font-medium text-foreground group"
              >
                <div className="flex items-center gap-2.5">
                  <action.icon size={14} className={action.color} />
                  {action.label}
                </div>
                <ArrowUpRight size={12} className="text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[13px] font-bold text-foreground flex items-center gap-2">
              <Clock size={14} className="text-muted-foreground" /> Recent Orders
            </h3>
            <button onClick={() => navigate('/sales')} className="text-[10px] font-semibold text-primary hover:underline">View all</button>
          </div>
          <div className="space-y-2">
            {recentOrders.map(order => (
              <div key={order.id} className="flex items-center justify-between text-[12px] py-1.5">
                <div>
                  <p className="font-semibold text-foreground">{order.id}</p>
                  <p className="text-[10px] text-muted-foreground">{order.customerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground">{formatCurrency(order.total)}</p>
                  <StatusBadge dot variant={order.status === 'Delivered' ? 'success' : order.status === 'Cancelled' ? 'danger' : order.status === 'Pending' ? 'warning' : 'default'}>
                    {order.status}
                  </StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts & Activity */}
        <div className="space-y-4">
          <div className="card-elevated p-5">
            <h3 className="text-[13px] font-bold text-foreground mb-2.5 flex items-center gap-2">
              <AlertTriangle size={13} className="text-warning" />
              Stock Alerts
              {(lowStockProducts.length + outOfStock.length) > 0 && (
                <span className="text-[9px] bg-destructive/10 text-destructive px-1.5 py-0.5 rounded font-bold">{lowStockProducts.length + outOfStock.length}</span>
              )}
            </h3>
            <div className="space-y-1.5">
              {outOfStock.slice(0, 2).map(p => (
                <div key={p.id} className="flex items-center justify-between text-[11px] py-1">
                  <span className="flex items-center gap-1.5">{p.emoji} <span className="truncate">{p.name}</span></span>
                  <StatusBadge variant="danger">Out</StatusBadge>
                </div>
              ))}
              {lowStockProducts.slice(0, 3).map(p => (
                <div key={p.id} className="flex items-center justify-between text-[11px] py-1">
                  <span className="flex items-center gap-1.5">{p.emoji} <span className="truncate">{p.name}</span></span>
                  <StatusBadge variant="warning">{p.stock} left</StatusBadge>
                </div>
              ))}
              {lowStockProducts.length === 0 && outOfStock.length === 0 && (
                <p className="text-[11px] text-muted-foreground py-2">All stock levels healthy ✅</p>
              )}
            </div>
          </div>

          <div className="card-elevated p-5">
            <h3 className="text-[13px] font-bold text-foreground mb-2.5 flex items-center gap-2">
              <Activity size={13} className="text-primary" /> Recent Activity
            </h3>
            <div className="space-y-1.5">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-start gap-2 text-[11px] py-1">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${a.type === 'success' ? 'bg-success' : a.type === 'warning' ? 'bg-warning' : 'bg-destructive'}`} />
                  <div>
                    <p className="text-foreground leading-relaxed">{a.msg}</p>
                    <p className="text-[9px] text-muted-foreground">{a.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Dashboard;
