import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { Plus, Edit, Trash2, Eye, MapPin, Globe } from 'lucide-react';
import { toast } from 'sonner';
import type { Customer } from '@/data/mockData';

const typeVariant = (t: string) => t === 'VIP' ? 'gold' : t === 'Wholesale' ? 'info' : 'muted';

const emptyCustomer: Omit<Customer, 'id'> = {
  name: '', email: '', phone: '', company: '', address: '', city: '', country: '',
  type: 'Retail', status: 'Active', totalOrders: 0, totalSpent: 0, notes: '', joinDate: '',
};

const Customers: React.FC = () => {
  const { state, dispatch } = useERP();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyCustomer);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [detailCustomer, setDetailCustomer] = useState<Customer | null>(null);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = state.customers.filter(c => (!filterType || c.type === filterType) && (!filterStatus || c.status === filterStatus));

  const openAdd = () => { setForm({ ...emptyCustomer, joinDate: new Date().toISOString().split('T')[0] }); setEditing(null); setErrors({}); setModalOpen(true); };
  const openEdit = (c: Customer) => { setForm(c); setEditing(c); setErrors({}); setModalOpen(true); };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (editing) {
      dispatch({ type: 'UPDATE_CUSTOMER', payload: { ...editing, ...form } });
      toast.success('Customer updated');
    } else {
      dispatch({ type: 'ADD_CUSTOMER', payload: { ...form, id: `c${Date.now()}` } as Customer });
      toast.success('Customer added');
    }
    setModalOpen(false);
  };

  const handleDelete = () => { if (deleteId) { dispatch({ type: 'DELETE_CUSTOMER', payload: deleteId }); toast.success('Customer deleted'); setDeleteId(null); } };

  const updateForm = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true, render: (c: Customer) => (
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">{c.name.split(' ').map(n => n[0]).join('')}</div>
        <div>
          <span className="font-medium text-foreground">{c.name}</span>
          <p className="text-[11px] text-muted-foreground">{c.email}</p>
        </div>
      </div>
    )},
    { key: 'company', label: 'Company', sortable: true, render: (c: Customer) => c.company || <span className="text-muted-foreground">—</span> },
    { key: 'type', label: 'Type', render: (c: Customer) => <StatusBadge variant={typeVariant(c.type)}>{c.type}</StatusBadge> },
    { key: 'totalOrders', label: 'Orders', sortable: true },
    { key: 'totalSpent', label: 'Total Spent', sortable: true, render: (c: Customer) => <span className="font-semibold">${c.totalSpent.toLocaleString()}</span> },
    { key: 'city', label: 'Location', render: (c: Customer) => c.city ? <span className="text-xs">{c.city}, {c.country}</span> : '—' },
    { key: 'status', label: 'Status', render: (c: Customer) => <StatusBadge dot variant={c.status === 'Active' ? 'success' : 'muted'}>{c.status}</StatusBadge> },
    { key: 'actions', label: '', render: (c: Customer) => (
      <div className="flex items-center gap-0.5">
        <button onClick={() => setDetailCustomer(c)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Eye size={15} /></button>
        <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit size={15} /></button>
        <button onClick={() => setDeleteId(c.id)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  const InputField = ({ label, field, type = 'text', required = false }: { label: string; field: string; type?: string; required?: boolean }) => (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1.5">{label}{required && <span className="text-destructive ml-0.5">*</span>}</label>
      <input type={type} value={(form as any)[field]} onChange={e => updateForm(field, e.target.value)}
        className={`w-full px-3 py-2.5 bg-muted border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all ${errors[field] ? 'border-destructive' : 'border-border'}`} />
      {errors[field] && <p className="text-[11px] text-destructive mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <PageWrapper title="Customers" subtitle={`${state.customers.length} customers · ${state.customers.filter(c => c.type === 'VIP').length} VIP`}
      actions={<button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shadow-sm shadow-primary/25"><Plus size={16} /> Add Customer</button>}
    >
      <DataTable columns={columns} data={filtered} searchPlaceholder="Search customers..." searchKeys={['name', 'email', 'company', 'city']}
        filters={
          <>
            <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
              <option value="">All Types</option>
              {['Retail', 'Wholesale', 'VIP'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
              <option value="">All Statuses</option>
              {['Active', 'Inactive'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </>
        }
      />

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Customer' : 'Add Customer'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Full Name" field="name" required />
          <InputField label="Email" field="email" type="email" required />
          <InputField label="Phone" field="phone" required />
          <InputField label="Company" field="company" />
          <InputField label="Address" field="address" />
          <InputField label="City" field="city" />
          <InputField label="Country" field="country" />
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Customer Type</label>
            <select value={form.type} onChange={e => updateForm('type', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {['Retail', 'Wholesale', 'VIP'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Status</label>
            <select value={form.status} onChange={e => updateForm('status', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {['Active', 'Inactive'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-foreground mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={e => updateForm('notes', e.target.value)} rows={2} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 shadow-sm shadow-primary/25">{editing ? 'Update' : 'Add'} Customer</button>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!detailCustomer} onClose={() => setDetailCustomer(null)} title="Customer Details" maxWidth="max-w-xl">
        {detailCustomer && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-lg font-bold">{detailCustomer.name.split(' ').map(n => n[0]).join('')}</div>
              <div>
                <h3 className="text-lg font-bold text-foreground">{detailCustomer.name}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <StatusBadge variant={typeVariant(detailCustomer.type)}>{detailCustomer.type}</StatusBadge>
                  <StatusBadge dot variant={detailCustomer.status === 'Active' ? 'success' : 'muted'}>{detailCustomer.status}</StatusBadge>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Email', detailCustomer.email], ['Phone', detailCustomer.phone],
                ['Company', detailCustomer.company || '—'], ['Location', `${detailCustomer.city}, ${detailCustomer.country}`],
                ['Total Orders', String(detailCustomer.totalOrders)], ['Total Spent', `$${detailCustomer.totalSpent.toLocaleString()}`],
                ['Member Since', detailCustomer.joinDate], ['Address', detailCustomer.address || '—'],
              ].map(([l, v]) => (
                <div key={l}><span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block">{l}</span><span className="text-foreground font-medium">{v}</span></div>
              ))}
            </div>
            {detailCustomer.notes && <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-xl"><strong>Notes:</strong> {detailCustomer.notes}</p>}
            <div className="border-t border-border pt-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Order History</h4>
              {state.salesOrders.filter(o => o.customerId === detailCustomer.id).length === 0 ? (
                <p className="text-sm text-muted-foreground">No orders found.</p>
              ) : (
                state.salesOrders.filter(o => o.customerId === detailCustomer.id).slice(0, 5).map(o => (
                  <div key={o.id} className="flex justify-between items-center py-2 border-b border-border last:border-0 text-sm">
                    <div>
                      <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{o.id}</span>
                      <span className="text-muted-foreground ml-2">{o.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge variant={o.status === 'Delivered' ? 'success' : o.status === 'Cancelled' ? 'danger' : 'default'}>{o.status}</StatusBadge>
                      <span className="font-semibold">${o.total.toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Customer">
        <div className="text-center py-4">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3"><Trash2 size={20} className="text-destructive" /></div>
          <p className="text-sm text-foreground font-medium mb-1">Delete this customer?</p>
          <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
        </div>
        <div className="flex justify-center gap-2 mt-4">
          <button onClick={() => setDeleteId(null)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">Cancel</button>
          <button onClick={handleDelete} className="px-5 py-2.5 text-sm font-semibold bg-destructive text-destructive-foreground rounded-xl hover:opacity-90">Delete</button>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default Customers;
