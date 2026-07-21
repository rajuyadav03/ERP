import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import KPICard from '@/components/ui/KPICard';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { Package, AlertTriangle, XCircle, CheckCircle, ArrowDownUp } from 'lucide-react';
import { toast } from 'sonner';
import type { Product, StockMovement } from '@/data/mockData';

const Inventory: React.FC = () => {
  const { state, dispatch } = useERP();
  const [adjustModal, setAdjustModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustType, setAdjustType] = useState<'Add' | 'Remove' | 'Transfer'>('Add');
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustReason, setAdjustReason] = useState('');
  const [showMovements, setShowMovements] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');

  const totalSKUs = state.products.length;
  const inStock = state.products.filter(p => p.stock > p.minStockLevel).length;
  const lowStock = state.products.filter(p => p.stock > 0 && p.stock <= p.minStockLevel).length;
  const outOfStock = state.products.filter(p => p.stock === 0).length;
  const totalStockValue = state.products.reduce((a, p) => a + p.stock * p.price, 0);

  const filteredProducts = state.products.filter(p => !filterCategory || p.category === filterCategory);

  const openAdjust = (p: Product) => {
    setSelectedProduct(p);
    setAdjustType('Add');
    setAdjustQty(0);
    setAdjustReason('');
    setAdjustModal(true);
  };

  const handleAdjust = () => {
    if (!selectedProduct || adjustQty <= 0) { toast.error('Enter a valid quantity'); return; }
    if (!adjustReason.trim()) { toast.error('Please provide a reason'); return; }
    const newStock = adjustType === 'Add' ? selectedProduct.stock + adjustQty : Math.max(0, selectedProduct.stock - adjustQty);
    const newStatus = newStock === 0 ? 'Inactive' : newStock <= selectedProduct.minStockLevel ? 'Low Stock' : 'Active';
    dispatch({ type: 'UPDATE_PRODUCT', payload: { ...selectedProduct, stock: newStock, status: newStatus as Product['status'], lastUpdated: new Date().toISOString().split('T')[0] } });
    dispatch({ type: 'ADD_STOCK_MOVEMENT', payload: {
      id: `sm${Date.now()}`, productId: selectedProduct.id, productName: selectedProduct.name,
      type: adjustType, quantity: adjustQty, date: new Date().toISOString().split('T')[0],
      reference: `ADJ-${Date.now().toString(36).toUpperCase()}`, notes: adjustReason,
    } as StockMovement });
    toast.success(`Stock ${adjustType === 'Add' ? 'added' : 'removed'} successfully`);
    setAdjustModal(false);
  };

  const columns = [
    { key: 'name', label: 'Product', sortable: true, render: (p: Product) => (
      <div className="flex items-center gap-2.5">
        <span className="text-lg">{p.emoji}</span>
        <div>
          <span className="font-medium text-foreground">{p.name}</span>
          <p className="text-[11px] text-muted-foreground font-mono">{p.sku}</p>
        </div>
      </div>
    )},
    { key: 'stock', label: 'Current Stock', sortable: true, render: (p: Product) => (
      <div className="flex items-center gap-2.5">
        <span className={`font-semibold ${p.stock <= p.minStockLevel ? 'text-destructive' : 'text-foreground'}`}>{p.stock}</span>
        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${p.stock === 0 ? 'bg-destructive' : p.stock <= p.minStockLevel ? 'bg-warning' : 'bg-success'}`}
            style={{ width: `${Math.min(100, (p.stock / p.maxStockLevel) * 100)}%` }}
          />
        </div>
      </div>
    )},
    { key: 'minStockLevel', label: 'Min', sortable: true },
    { key: 'maxStockLevel', label: 'Max', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'lastUpdated', label: 'Last Updated', sortable: true },
    { key: 'status', label: 'Status', render: (p: Product) => (
      <StatusBadge dot variant={p.stock === 0 ? 'danger' : p.stock <= p.minStockLevel ? 'warning' : 'success'}>
        {p.stock === 0 ? 'Out of Stock' : p.stock <= p.minStockLevel ? 'Low Stock' : 'In Stock'}
      </StatusBadge>
    )},
    { key: 'actions', label: '', render: (p: Product) => (
      <button onClick={() => openAdjust(p)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
        <ArrowDownUp size={12} /> Adjust
      </button>
    )},
  ];

  const movementColumns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'productName', label: 'Product', sortable: true, render: (m: StockMovement) => <span className="font-medium text-foreground">{m.productName}</span> },
    { key: 'type', label: 'Type', render: (m: StockMovement) => (
      <StatusBadge dot variant={m.type === 'Add' ? 'success' : m.type === 'Remove' ? 'danger' : 'info'}>{m.type}</StatusBadge>
    )},
    { key: 'quantity', label: 'Qty', sortable: true, render: (m: StockMovement) => <span className="font-semibold">{m.type === 'Remove' ? '-' : '+'}{m.quantity}</span> },
    { key: 'reference', label: 'Reference', render: (m: StockMovement) => <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{m.reference}</span> },
    { key: 'notes', label: 'Reason' },
  ];

  return (
    <PageWrapper title="Inventory" subtitle="Stock levels, adjustments & movement history">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <KPICard title="Total SKUs" value={String(totalSKUs)} icon={Package} iconColor="text-primary" />
        <KPICard title="In Stock" value={String(inStock)} icon={CheckCircle} iconColor="text-success" />
        <KPICard title="Low Stock" value={String(lowStock)} icon={AlertTriangle} iconColor="text-warning" />
        <KPICard title="Out of Stock" value={String(outOfStock)} icon={XCircle} iconColor="text-destructive" />
        <KPICard title="Stock Value" value={`$${totalStockValue.toLocaleString()}`} icon={Package} iconColor="text-primary" />
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setShowMovements(false)} className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${!showMovements ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground hover:bg-border'}`}>
          Stock Levels
        </button>
        <button onClick={() => setShowMovements(true)} className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${showMovements ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground hover:bg-border'}`}>
          Movement History ({state.stockMovements.length})
        </button>
      </div>

      {!showMovements ? (
        <DataTable columns={columns} data={filteredProducts} searchPlaceholder="Search products..." searchKeys={['name', 'sku']}
          filters={
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
              <option value="">All Categories</option>
              {['Electronics', 'Clothing', 'Food & Beverage', 'Office Supplies', 'Machinery'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          }
        />
      ) : (
        <DataTable columns={movementColumns} data={[...state.stockMovements].reverse()} searchPlaceholder="Search movements..." searchKeys={['productName', 'reference', 'notes']} />
      )}

      <Modal open={adjustModal} onClose={() => setAdjustModal(false)} title="Adjust Stock">
        {selectedProduct && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
              <span className="text-2xl">{selectedProduct.emoji}</span>
              <div>
                <p className="font-medium text-foreground">{selectedProduct.name}</p>
                <p className="text-xs text-muted-foreground">Current stock: <strong>{selectedProduct.stock}</strong> · Min: {selectedProduct.minStockLevel}</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Adjustment Type</label>
              <div className="flex gap-2">
                {(['Add', 'Remove', 'Transfer'] as const).map(t => (
                  <button key={t} onClick={() => setAdjustType(t)} className={`flex-1 py-2.5 text-sm font-medium rounded-xl transition-all border ${adjustType === t ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-border'}`}>
                    {t === 'Add' ? '+ Add' : t === 'Remove' ? '- Remove' : '↔ Transfer'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Quantity<span className="text-destructive ml-0.5">*</span></label>
              <input type="number" min={1} value={adjustQty} onChange={e => setAdjustQty(Number(e.target.value))} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Reason<span className="text-destructive ml-0.5">*</span></label>
              <textarea value={adjustReason} onChange={e => setAdjustReason(e.target.value)} rows={2} placeholder="e.g., Received from supplier PO-2001" className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40" />
            </div>
            {adjustQty > 0 && (
              <div className="p-3 bg-muted/50 rounded-xl text-sm">
                <span className="text-muted-foreground">New stock level: </span>
                <span className="font-bold text-foreground">{adjustType === 'Add' ? selectedProduct.stock + adjustQty : Math.max(0, selectedProduct.stock - adjustQty)}</span>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button onClick={() => setAdjustModal(false)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border transition-colors">Cancel</button>
              <button onClick={handleAdjust} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity shadow-sm shadow-primary/25">Confirm Adjustment</button>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
};

export default Inventory;
