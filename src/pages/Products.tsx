import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/data/mockData';

const categories = ['Electronics', 'Clothing', 'Food & Beverage', 'Office Supplies', 'Machinery'];
const statusOptions = ['Active', 'Inactive', 'Low Stock'];
const emojiOptions = ['📦', '🎧', '🔌', '⌨️', '🖥️', '🖱️', '👕', '👖', '👟', '🧥', '👔', '☕', '🍵', '🍫', '💧', '📄', '🖊️', '📝', '🔧', '⚙️', '🌀', '🔥', '✂️'];

const emptyProduct: Omit<Product, 'id'> = {
  name: '', sku: '', category: 'Electronics', description: '', price: 0, costPrice: 0,
  stock: 0, minStockLevel: 10, maxStockLevel: 100, supplier: '', status: 'Active', emoji: '📦', lastUpdated: '',
};

const Products: React.FC = () => {
  const { state, dispatch } = useERP();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredProducts = state.products.filter(p =>
    (!filterCategory || p.category === filterCategory) &&
    (!filterStatus || p.status === filterStatus)
  );

  const openAdd = () => { setForm({ ...emptyProduct, lastUpdated: new Date().toISOString().split('T')[0] }); setEditing(null); setErrors({}); setModalOpen(true); };
  const openEdit = (p: Product) => { setForm(p); setEditing(p); setErrors({}); setModalOpen(true); };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Product name is required';
    if (!form.sku.trim()) e.sku = 'SKU is required';
    if (form.price <= 0) e.price = 'Price must be greater than 0';
    if (form.costPrice < 0) e.costPrice = 'Cost price cannot be negative';
    if (form.stock < 0) e.stock = 'Stock cannot be negative';
    if (form.minStockLevel < 0) e.minStockLevel = 'Min stock cannot be negative';
    if (!editing && state.products.some(p => p.sku === form.sku)) e.sku = 'SKU already exists';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const autoStatus = form.stock === 0 ? 'Inactive' : form.stock <= form.minStockLevel ? 'Low Stock' : form.status;
    if (editing) {
      dispatch({ type: 'UPDATE_PRODUCT', payload: { ...editing, ...form, status: autoStatus as Product['status'], lastUpdated: new Date().toISOString().split('T')[0] } });
      toast.success('Product updated successfully');
    } else {
      dispatch({ type: 'ADD_PRODUCT', payload: { ...form, id: `p${Date.now()}`, status: autoStatus as Product['status'], lastUpdated: new Date().toISOString().split('T')[0] } as Product });
      toast.success('Product added successfully');
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteId) {
      dispatch({ type: 'DELETE_PRODUCT', payload: deleteId });
      toast.success('Product deleted');
      setDeleteId(null);
    }
  };

  const exportCSV = () => {
    const headers = ['ID,Name,SKU,Category,Price,Cost Price,Stock,Min Stock,Max Stock,Supplier,Status'];
    const rows = state.products.map(p => `${p.id},"${p.name}",${p.sku},${p.category},${p.price},${p.costPrice},${p.stock},${p.minStockLevel},${p.maxStockLevel},"${p.supplier}",${p.status}`);
    const blob = new Blob([headers.concat(rows).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'products.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported to CSV');
  };

  const columns = [
    { key: 'emoji', label: '', render: (p: Product) => <span className="text-xl">{p.emoji}</span>, className: 'w-12' },
    { key: 'name', label: 'Name', sortable: true, render: (p: Product) => (
      <div>
        <span className="font-medium text-foreground">{p.name}</span>
        <p className="text-[11px] text-muted-foreground truncate max-w-[200px]">{p.description}</p>
      </div>
    )},
    { key: 'sku', label: 'SKU', sortable: true, render: (p: Product) => <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{p.sku}</span> },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'price', label: 'Price', sortable: true, render: (p: Product) => (
      <div>
        <span className="font-semibold text-foreground">${p.price.toFixed(2)}</span>
        <p className="text-[10px] text-muted-foreground">Cost: ${p.costPrice.toFixed(2)}</p>
      </div>
    )},
    { key: 'stock', label: 'Stock', sortable: true, render: (p: Product) => (
      <div className="flex items-center gap-2">
        <span className={p.stock <= p.minStockLevel ? 'text-destructive font-semibold' : 'font-medium'}>{p.stock}</span>
        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${p.stock === 0 ? 'bg-destructive' : p.stock <= p.minStockLevel ? 'bg-warning' : 'bg-success'}`}
            style={{ width: `${Math.min(100, (p.stock / p.maxStockLevel) * 100)}%` }} />
        </div>
      </div>
    )},
    { key: 'status', label: 'Status', render: (p: Product) => (
      <StatusBadge dot variant={p.status === 'Active' ? 'success' : p.status === 'Low Stock' ? 'warning' : 'muted'}>
        {p.status}
      </StatusBadge>
    )},
    { key: 'actions', label: '', render: (p: Product) => (
      <div className="flex items-center gap-0.5">
        <button onClick={() => setViewProduct(p)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Eye size={15} /></button>
        <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"><Edit size={15} /></button>
        <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  const updateForm = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  };

  const InputField = ({ label, field, type = 'text', required = false }: { label: string; field: string; type?: string; required?: boolean }) => (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1.5">{label}{required && <span className="text-destructive ml-0.5">*</span>}</label>
      <input
        type={type}
        value={(form as any)[field]}
        onChange={e => updateForm(field, type === 'number' ? Number(e.target.value) : e.target.value)}
        className={`w-full px-3 py-2.5 bg-muted border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all ${errors[field] ? 'border-destructive' : 'border-border'}`}
      />
      {errors[field] && <p className="text-[11px] text-destructive mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <PageWrapper title="Products" subtitle={`${state.products.length} total products · ${state.products.filter(p => p.status === 'Active').length} active`}
      actions={
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm shadow-primary/25">
          <Plus size={16} /> Add Product
        </button>
      }
    >
      <DataTable
        columns={columns}
        data={filteredProducts}
        searchPlaceholder="Search by name or SKU..."
        searchKeys={['name', 'sku', 'description']}
        onExport={exportCSV}
        filters={
          <>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
              <option value="">All Statuses</option>
              {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </>
        }
      />

      {/* View Product Modal */}
      <Modal open={!!viewProduct} onClose={() => setViewProduct(null)} title={viewProduct?.name || ''} maxWidth="max-w-xl">
        {viewProduct && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-2">
              <span className="text-4xl">{viewProduct.emoji}</span>
              <div>
                <h3 className="text-lg font-bold text-foreground">{viewProduct.name}</h3>
                <p className="text-xs text-muted-foreground font-mono">{viewProduct.sku} · {viewProduct.category}</p>
              </div>
            </div>
            {viewProduct.description && <p className="text-sm text-muted-foreground">{viewProduct.description}</p>}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Price', `$${viewProduct.price.toFixed(2)}`], ['Cost Price', `$${viewProduct.costPrice.toFixed(2)}`],
                ['Margin', `${((1 - viewProduct.costPrice / viewProduct.price) * 100).toFixed(1)}%`],
                ['Stock', `${viewProduct.stock} / ${viewProduct.maxStockLevel}`], ['Min Stock', String(viewProduct.minStockLevel)],
                ['Supplier', viewProduct.supplier || '—'], ['Status', viewProduct.status], ['Last Updated', viewProduct.lastUpdated],
              ].map(([l, v]) => (
                <div key={l} className="flex flex-col">
                  <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">{l}</span>
                  <span className="text-foreground font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add New Product'} maxWidth="max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Product Name" field="name" required />
          <InputField label="SKU" field="sku" required />
          <InputField label="Selling Price" field="price" type="number" required />
          <InputField label="Cost Price" field="costPrice" type="number" />
          <InputField label="Stock Quantity" field="stock" type="number" />
          <InputField label="Min Stock Level" field="minStockLevel" type="number" />
          <InputField label="Max Stock Level" field="maxStockLevel" type="number" />
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Supplier</label>
            <select value={form.supplier} onChange={e => updateForm('supplier', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              <option value="">Select supplier...</option>
              {state.suppliers.filter(s => s.status === 'Active').map(s => <option key={s.id} value={s.company}>{s.company}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Category</label>
            <select value={form.category} onChange={e => updateForm('category', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Status</label>
            <select value={form.status} onChange={e => updateForm('status', e.target.value)} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
              {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Icon</label>
            <div className="flex flex-wrap gap-1">
              {emojiOptions.slice(0, 12).map(e => (
                <button key={e} type="button" onClick={() => updateForm('emoji', e)} className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition-all ${form.emoji === e ? 'bg-primary/10 border-2 border-primary' : 'hover:bg-muted border border-transparent'}`}>
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-foreground mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => updateForm('description', e.target.value)} rows={2} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity shadow-sm shadow-primary/25">{editing ? 'Update' : 'Create'} Product</button>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Product">
        <div className="text-center py-4">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
            <Trash2 size={20} className="text-destructive" />
          </div>
          <p className="text-sm text-foreground font-medium mb-1">Are you sure?</p>
          <p className="text-xs text-muted-foreground">This action cannot be undone. The product will be permanently removed.</p>
        </div>
        <div className="flex justify-center gap-2 mt-4">
          <button onClick={() => setDeleteId(null)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors">Cancel</button>
          <button onClick={handleDelete} className="px-5 py-2.5 text-sm font-semibold bg-destructive text-destructive-foreground rounded-xl hover:opacity-90 transition-opacity">Delete</button>
        </div>
      </Modal>
    </PageWrapper>
  );
};

export default Products;
