import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { useAuth } from '@/context/AuthContext';
import PageWrapper from '@/components/layout/PageWrapper';
import StatusBadge from '@/components/ui/StatusBadge';
import { toast } from 'sonner';
import { rolePermissions, mockUsers } from '@/data/mockData';
import { Building2, Users, Shield, SlidersHorizontal, Save } from 'lucide-react';

const tabs = [
  { label: 'Company', icon: Building2 },
  { label: 'Users', icon: Users },
  { label: 'Roles', icon: Shield },
  { label: 'Preferences', icon: SlidersHorizontal },
];

const Settings: React.FC = () => {
  const { state, dispatch } = useERP();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [company, setCompany] = useState({ ...state.companySettings });

  const saveCompany = () => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: company });
    toast.success('Settings saved successfully');
  };

  return (
    <PageWrapper title="Settings" subtitle="System configuration & preferences">
      <div className="flex gap-1.5 mb-6 flex-wrap">
        {tabs.map((tab, i) => (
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
        <div className="card-elevated p-6 max-w-2xl">
          <h3 className="text-base font-bold text-foreground mb-5">Company Information</h3>
          <div className="space-y-4">
            {[
              { key: 'name', label: 'Company Name', placeholder: 'Acme Corporation' },
              { key: 'address', label: 'Address', placeholder: '123 Business Ave' },
              { key: 'currency', label: 'Currency', placeholder: 'USD' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-[12px] font-semibold text-foreground mb-1.5">{f.label}</label>
                <input type="text" value={(company as any)[f.key]} onChange={e => setCompany(prev => ({ ...prev, [f.key]: e.target.value }))}
                  className="input-field" placeholder={f.placeholder} />
              </div>
            ))}
            <div>
              <label className="block text-[12px] font-semibold text-foreground mb-1.5">Tax Rate (%)</label>
              <input type="number" value={company.taxRate} onChange={e => setCompany(prev => ({ ...prev, taxRate: Number(e.target.value) }))} className="input-field" />
            </div>
            <button onClick={saveCompany} className="flex items-center gap-2 px-4 py-2.5 btn-primary">
              <Save size={14} /> Save Changes
            </button>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="card-elevated overflow-hidden max-w-3xl">
          <div className="px-5 py-3.5 border-b border-border bg-muted/20">
            <h3 className="text-[13px] font-bold text-foreground">System Users</h3>
            <p className="text-[11px] text-muted-foreground">{mockUsers.length} registered accounts</p>
          </div>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Name</th>
                <th className="text-left px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Email</th>
                <th className="text-left px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Role</th>
                <th className="text-left px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody>
              {mockUsers.map(u => (
                <tr key={u.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold">
                        {u.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="font-medium text-foreground">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-5 py-3"><StatusBadge variant={u.role === 'Admin' ? 'danger' : u.role === 'Manager' ? 'warning' : 'default'}>{u.role}</StatusBadge></td>
                  <td className="px-5 py-3"><StatusBadge variant="success" dot>Active</StatusBadge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 2 && (
        <div className="card-elevated overflow-hidden max-w-4xl">
          <div className="px-5 py-3.5 border-b border-border bg-muted/20">
            <h3 className="text-[13px] font-bold text-foreground">Role Permissions Matrix</h3>
            <p className="text-[11px] text-muted-foreground">Module access by role</p>
          </div>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Module</th>
                <th className="text-center px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Admin</th>
                <th className="text-center px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Manager</th>
                <th className="text-center px-5 py-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Employee</th>
              </tr>
            </thead>
            <tbody>
              {rolePermissions.Admin.map(mod => (
                <tr key={mod} className="border-b border-border/60 last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-2.5 font-medium text-foreground">{mod}</td>
                  <td className="text-center px-5 py-2.5">
                    <span className={`inline-flex w-5 h-5 rounded items-center justify-center text-[10px] ${rolePermissions.Admin.includes(mod) ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                      {rolePermissions.Admin.includes(mod) ? '✓' : '—'}
                    </span>
                  </td>
                  <td className="text-center px-5 py-2.5">
                    <span className={`inline-flex w-5 h-5 rounded items-center justify-center text-[10px] ${rolePermissions.Manager.includes(mod) ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                      {rolePermissions.Manager.includes(mod) ? '✓' : '—'}
                    </span>
                  </td>
                  <td className="text-center px-5 py-2.5">
                    <span className={`inline-flex w-5 h-5 rounded items-center justify-center text-[10px] ${rolePermissions.Employee.includes(mod) ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                      {rolePermissions.Employee.includes(mod) ? '✓' : '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 3 && (
        <div className="card-elevated p-6 max-w-2xl">
          <h3 className="text-base font-bold text-foreground mb-5">Preferences</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold text-foreground mb-1.5">Timezone</label>
              <select value={company.timezone} onChange={e => setCompany(prev => ({ ...prev, timezone: e.target.value }))} className="input-field">
                {['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Kolkata', 'Australia/Sydney'].map(tz => (
                  <option key={tz} value={tz}>{tz.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-foreground mb-1.5">Date Format</label>
              <select value={company.dateFormat} onChange={e => setCompany(prev => ({ ...prev, dateFormat: e.target.value }))} className="input-field">
                {['MMM DD, YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD', 'MM/DD/YYYY'].map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-foreground mb-1.5">Currency</label>
              <select value={company.currency} onChange={e => setCompany(prev => ({ ...prev, currency: e.target.value }))} className="input-field">
                {['USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD', 'JPY'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <button onClick={saveCompany} className="flex items-center gap-2 px-4 py-2.5 btn-primary">
              <Save size={14} /> Save Preferences
            </button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
};

export default Settings;
