import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import StarRating from '@/components/ui/StarRating';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { Supplier } from '@/data/mockData';

const emptySupplier: Omit<Supplier, 'id'> = {
  company: '', contact: '', email: '', phone: '', address: '',
  paymentTerms: 'Net 30', leadTime: 7, rating: 3, status: 'Active', productsSupplied: 0, notes: '',
};

const Suppliers: React.FC = () => {
  const { state, dispatch } = useERP();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState(emptySupplier);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [detailSupplier, setDetailSupplier] = useState<Supplier | null>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = state.suppliers.filter(s => !filterStatus || s.status === filterStatus);

  const openAdd = () => { setForm({ ...emptySupplier }); setEditing(null); setErrors({}); setModalOpen(true); };
  const openEdit = (s: Supplier) => { setForm(s); setEditing(s); setErrors({}); setModalOpen(true); };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.company.trim()) e.company = 'Company is required';
    if (!form.contact.trim()) e.contact = 'Contact person is required';
    if (!form.email.trim()) e.email = 'Email is required';
    if (form.leadTime <= 0) e.leadTime = 'Lead time must be positive';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (editing) { dispatch({ type: 'UPDATE_SUPPLIER', payload: { ...editing, ...form } }); toast.success('Supplier updated'); }
    else { dispatch({ type: 'ADD_SUPPLIER', payload: { ...form, id: `s${Date.now()}` } as Supplier }); toast.success('Supplier added'); }
    setModalOpen(false);
  };

  const handleDelete = () => { if (deleteId) { dispatch({ type: 'DELETE_SUPPLIER', payload: deleteId }); toast.success('Supplier deleted'); setDeleteId(null); } };
  const updateForm = (key: string, value: any) => { setForm(prev => ({ ...prev, [key]: value })); if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; }); };

  const columns = [
    { key: 'company', label: 'Company', sortable: true, render: (s: Supplier) => (
      <div>
        <span className="font-medium text-foreground">{s.company}</span>
        <p className="text-[11px] text-muted-foreground">{s.contact}</p>
      </div>
    )},
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'paymentTerms', label: 'Terms', render: (s: Supplier) => <span className="text-xs bg-muted px-2 py-0.5 rounded-lg font-medium">{s.paymentTerms}</span> },
    { key: 'leadTime', label: 'Lead Time', sortable: true, render: (s: Supplier) => `${s.leadTime} days` },
    { key: 'rating', label: 'Rating', sortable: true, render: (s: Supplier) => <StarRating rating={s.rating} size={14} /> },
    { key: 'status', label: 'Status', render: (s: Supplier) => <StatusBadge dot variant={s.status === 'Active' ? 'success' : 'muted'}>{s.status}</StatusBadge> },
    { key: 'actions', label: '', render: (s: Supplier) => (
      <div className="flex items-center gap-0.5">
        <button onClick={() => setDetailSupplier(s)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Eye size={15} /></button>
        <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"><Edit size={15} /></button>
        <button onClick={() => setDeleteId(s.id)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive"><Trash2 size={15} /></button>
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
    <PageWrapper title="Suppliers" subtitle={`${state.suppliers.length} suppliers · ${state.suppliers.filter(s => s.status === 'Active').length} active`}
      actions={<button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shadow-sm shadow-primary/25"><Plus size={16} /> Add Supplier</button>}
    >
      <DataTable columns={columns} data={filtered} searchPlaceholder="Search suppliers..." searchKeys={['company', 'contact', 'email']}
        filters={
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
            <option value="">All Statuses</option>
            {['Active', 'Inactive'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        }
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Company Name" field="company" required />
          <InputField label="Contact Person" field="contact" required />
          <InputField label="Email" field="email" type="email" required />
          <InputField label="Phone" field="phone" />
          <div className="sm:col-span-2"><InputField label="Address" field="address" /></div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Payment Terms</label>
            <select value={form.paymentTerms} onChange={e => updateForm('paymentTerms', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {['Net 15', 'Net 30', 'Net 45', 'Net 60', 'Due on Receipt'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <InputField label="Lead Time (days)" field="leadTime" type="number" required />
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Rating</label>
            <div className="flex gap-1 mt-1">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" onClick={() => updateForm('rating', n)} className={`w-9 h-9 rounded-lg text-lg transition-all ${form.rating >= n ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground hover:bg-muted'}`}>
                  ★
                </button>
              ))}
            </div>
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
          <button onClick={handleSave} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 shadow-sm shadow-primary/25">{editing ? 'Update' : 'Add'} Supplier</button>
        </div>
      </Modal>

      <Modal open={!!detailSupplier} onClose={() => setDetailSupplier(null)} title="Supplier Details" maxWidth="max-w-xl">
        {detailSupplier && (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-bold text-foreground">{detailSupplier.company}</h3>
              <p className="text-sm text-muted-foreground">{detailSupplier.contact}</p>
              <div className="flex items-center gap-2 mt-2">
                <StatusBadge dot variant={detailSupplier.status === 'Active' ? 'success' : 'muted'}>{detailSupplier.status}</StatusBadge>
                <StarRating rating={detailSupplier.rating} size={14} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Email', detailSupplier.email], ['Phone', detailSupplier.phone], ['Address', detailSupplier.address || '—'],
                ['Payment Terms', detailSupplier.paymentTerms], ['Lead Time', `${detailSupplier.leadTime} days`], ['Products Supplied', String(detailSupplier.productsSupplied)],
              ].map(([l, v]) => (
                <div key={l}><span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block">{l}</span><span className="text-foreground font-medium">{v}</span></div>
              ))}
            </div>
            {detailSupplier.notes && <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-xl"><strong>Notes:</strong> {detailSupplier.notes}</p>}
            <div className="border-t border-border pt-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Purchase Orders</h4>
              {state.purchaseOrders.filter(po => po.supplierId === detailSupplier.id).length === 0 ? (
                <p className="text-sm text-muted-foreground">No purchase orders.</p>
              ) : (
                state.purchaseOrders.filter(po => po.supplierId === detailSupplier.id).map(po => (
                  <div key={po.id} className="flex justify-between items-center py-2 border-b border-border last:border-0 text-sm">
                    <div>
                      <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{po.id}</span>
                      <span className="text-muted-foreground ml-2">{po.date}</span>
                    </div>
                    <span className="font-semibold">${po.total.toLocaleString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Supplier">
        <div className="text-center py-4">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3"><Trash2 size={20} className="text-destructive" /></div>
          <p className="text-sm text-foreground font-medium mb-1">Delete this supplier?</p>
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

export default Suppliers;
