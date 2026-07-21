import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { Plus, Eye, X } from 'lucide-react';
import { toast } from 'sonner';
import InvoicePrint from '@/components/ui/InvoicePrint';
import type { PurchaseOrder, OrderItem } from '@/data/mockData';

const statusVariant = (s: string) => s === 'Received' ? 'success' : s === 'Cancelled' ? 'danger' : s === 'Draft' ? 'muted' : s === 'Sent' ? 'warning' : s === 'Confirmed' ? 'info' : 'default';

const Purchases: React.FC = () => {
  const { state, dispatch } = useERP();
  const [detailOrder, setDetailOrder] = useState<PurchaseOrder | null>(null);
  const [createModal, setCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [step, setStep] = useState(1);
  const [newOrder, setNewOrder] = useState({ supplierId: '', supplierName: '', items: [] as OrderItem[], expectedDelivery: '' });
  const [searchProduct, setSearchProduct] = useState('');
  const [addQty, setAddQty] = useState(10);

  const filteredOrders = state.purchaseOrders.filter(o => !filterStatus || o.status === filterStatus);

  const updateStatus = (order: PurchaseOrder, status: PurchaseOrder['status']) => {
    dispatch({ type: 'UPDATE_PURCHASE_ORDER', payload: { ...order, status } });
    if (status === 'Received') {
      order.items.forEach(item => {
        const product = state.products.find(p => p.id === item.productId);
        if (product) {
          dispatch({ type: 'UPDATE_PRODUCT', payload: { ...product, stock: product.stock + item.quantity, status: 'Active', lastUpdated: new Date().toISOString().split('T')[0] } });
          dispatch({ type: 'ADD_STOCK_MOVEMENT', payload: { id: `sm${Date.now()}${item.productId}`, productId: item.productId, productName: item.productName, type: 'Add' as const, quantity: item.quantity, date: new Date().toISOString().split('T')[0], reference: order.id, notes: `Received from ${order.supplierName}` } });
        }
      });
      toast.success(`PO ${order.id} received — inventory updated`);
    } else {
      toast.success(`PO ${order.id} → ${status}`);
    }
  };

  const handleCreate = () => {
    if (newOrder.items.length === 0) { toast.error('Add items'); return; }
    if (!newOrder.expectedDelivery) { toast.error('Set expected delivery date'); return; }
    const subtotal = newOrder.items.reduce((a, b) => a + b.total, 0);
    const tax = subtotal * (state.companySettings.taxRate / 100);
    const po: PurchaseOrder = {
      id: `PO-${Date.now().toString(36).toUpperCase()}`, supplierId: newOrder.supplierId, supplierName: newOrder.supplierName,
      date: new Date().toISOString().split('T')[0], expectedDelivery: newOrder.expectedDelivery,
      items: newOrder.items, subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100, total: Math.round((subtotal + tax) * 100) / 100, status: 'Draft',
    };
    dispatch({ type: 'ADD_PURCHASE_ORDER', payload: po });
    toast.success('Purchase order created');
    setCreateModal(false); setStep(1); setNewOrder({ supplierId: '', supplierName: '', items: [], expectedDelivery: '' });
  };

  const addItemToOrder = (productId: string) => {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;
    setNewOrder(prev => ({
      ...prev,
      items: [...prev.items.filter(i => i.productId !== productId), { productId, productName: product.name, quantity: addQty, price: product.costPrice, total: product.costPrice * addQty }],
    }));
    setSearchProduct('');
  };

  const removeItem = (productId: string) => {
    setNewOrder(prev => ({ ...prev, items: prev.items.filter(i => i.productId !== productId) }));
  };

  const columns = [
    { key: 'id', label: 'PO ID', sortable: true, render: (o: PurchaseOrder) => <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded font-semibold">{o.id}</span> },
    { key: 'supplierName', label: 'Supplier', sortable: true, render: (o: PurchaseOrder) => <span className="font-medium text-foreground">{o.supplierName}</span> },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'expectedDelivery', label: 'Expected', sortable: true },
    { key: 'items', label: 'Items', render: (o: PurchaseOrder) => <span className="text-muted-foreground">{o.items.length}</span> },
    { key: 'total', label: 'Total', sortable: true, render: (o: PurchaseOrder) => <span className="font-semibold">${o.total.toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: (o: PurchaseOrder) => (
      <select value={o.status} onChange={e => updateStatus(o, e.target.value as PurchaseOrder['status'])} className="text-[11px] px-2 py-1 bg-muted border border-border rounded-lg text-foreground font-medium">
        {['Draft', 'Sent', 'Confirmed', 'Received', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    )},
    { key: 'actions', label: '', render: (o: PurchaseOrder) => (
      <button onClick={() => setDetailOrder(o)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Eye size={16} /></button>
    )},
  ];

  const subtotal = newOrder.items.reduce((a, b) => a + b.total, 0);

  return (
    <PageWrapper title="Purchase Orders" subtitle="Manage supplier orders & restock inventory"
      actions={<button onClick={() => { setCreateModal(true); setStep(1); setNewOrder({ supplierId: '', supplierName: '', items: [], expectedDelivery: '' }); }} className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 shadow-sm shadow-primary/25"><Plus size={16} /> New PO</button>}
    >
      <DataTable columns={columns} data={filteredOrders} searchPlaceholder="Search POs..." searchKeys={['id', 'supplierName']}
        filters={
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
            <option value="">All Statuses</option>
            {['Draft', 'Sent', 'Confirmed', 'Received', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        }
      />

      {/* Detail Modal */}
      <Modal open={!!detailOrder} onClose={() => setDetailOrder(null)} title={`Purchase Order ${detailOrder?.id}`} maxWidth="max-w-2xl">
        {detailOrder && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[['Supplier', detailOrder.supplierName], ['Date', detailOrder.date], ['Expected', detailOrder.expectedDelivery], ['Status', null]].map(([l, v], i) => (
                <div key={i}>
                  <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider block">{l}</span>
                  {v ? <p className="font-medium text-foreground text-sm">{v}</p> : <StatusBadge dot variant={statusVariant(detailOrder.status)}>{detailOrder.status}</StatusBadge>}
                </div>
              ))}
            </div>
            <div className="bg-muted/30 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border bg-muted/50"><th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Product</th><th className="text-right px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Qty</th><th className="text-right px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Unit Cost</th><th className="text-right px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Total</th></tr></thead>
                <tbody>{detailOrder.items.map((item, i) => (
                  <tr key={i} className="border-b border-border last:border-0"><td className="px-4 py-2.5 font-medium">{item.productName}</td><td className="text-right px-4 py-2.5">{item.quantity}</td><td className="text-right px-4 py-2.5">${item.price.toFixed(2)}</td><td className="text-right px-4 py-2.5 font-semibold">${item.total.toFixed(2)}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <div className="text-right space-y-1 text-sm">
              <p className="text-muted-foreground">Subtotal: <span className="text-foreground font-medium">${detailOrder.subtotal.toFixed(2)}</span></p>
              <p className="text-muted-foreground">Tax ({state.companySettings.taxRate}%): <span className="text-foreground font-medium">${detailOrder.tax.toFixed(2)}</span></p>
              <p className="text-lg font-bold text-foreground pt-1 border-t border-border">Total: ${detailOrder.total.toFixed(2)}</p>
            </div>
            <div className="flex justify-end pt-2">
              <InvoicePrint
                type="Purchase Order"
                orderId={detailOrder.id}
                date={detailOrder.date}
                partyLabel="Supplier"
                partyName={detailOrder.supplierName}
                expectedDelivery={detailOrder.expectedDelivery}
                status={detailOrder.status}
                items={detailOrder.items}
                subtotal={detailOrder.subtotal}
                taxRate={state.companySettings.taxRate}
                tax={detailOrder.tax}
                total={detailOrder.total}
                companyName={state.companySettings.name}
                companyAddress={state.companySettings.address}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Purchase Order" maxWidth="max-w-2xl">
        <div className="flex items-center gap-2 mb-6">
          {['Supplier', 'Products', 'Confirm'].map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 ${step > i + 1 ? 'text-success' : step === i + 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${step > i + 1 ? 'bg-success text-white border-success' : step === i + 1 ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className="text-xs font-medium hidden sm:inline">{s}</span>
              </div>
              {i < 2 && <div className={`flex-1 h-0.5 rounded ${step > i + 1 ? 'bg-success' : 'bg-border'}`} />}
            </React.Fragment>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Supplier<span className="text-destructive ml-0.5">*</span></label>
              <select value={newOrder.supplierId} onChange={e => { const s = state.suppliers.find(s => s.id === e.target.value); setNewOrder(prev => ({ ...prev, supplierId: e.target.value, supplierName: s?.company || '' })); }} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
                <option value="">Choose supplier...</option>
                {state.suppliers.filter(s => s.status === 'Active').map(s => <option key={s.id} value={s.id}>{s.company} (Lead time: {s.leadTime} days)</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Expected Delivery<span className="text-destructive ml-0.5">*</span></label>
              <input type="date" value={newOrder.expectedDelivery} onChange={e => setNewOrder(prev => ({ ...prev, expectedDelivery: e.target.value }))} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground" />
            </div>
            <div className="flex justify-end">
              <button disabled={!newOrder.supplierId || !newOrder.expectedDelivery} onClick={() => setStep(2)} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input type="text" placeholder="Search products..." value={searchProduct} onChange={e => setSearchProduct(e.target.value)} className="flex-1 px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40" />
              <input type="number" min={1} value={addQty} onChange={e => setAddQty(Math.max(1, Number(e.target.value)))} className="w-20 px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground text-center" />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1 border border-border rounded-xl p-2">
              {state.products.filter(p => p.name.toLowerCase().includes(searchProduct.toLowerCase())).map(p => (
                <button key={p.id} onClick={() => addItemToOrder(p.id)} className="w-full flex justify-between px-3 py-2 rounded-lg hover:bg-muted text-sm transition-colors">
                  <span>{p.emoji} {p.name} <span className="text-[10px] text-muted-foreground">(Stock: {p.stock})</span></span>
                  <span className="font-medium">${p.costPrice.toFixed(2)}</span>
                </button>
              ))}
            </div>
            {newOrder.items.length > 0 && (
              <div className="border border-border rounded-xl overflow-hidden">
                <div className="px-3 py-2 bg-muted/50 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Order Items ({newOrder.items.length})</div>
                {newOrder.items.map(item => (
                  <div key={item.productId} className="flex items-center justify-between px-3 py-2 border-t border-border">
                    <span className="text-sm font-medium">{item.productName} × {item.quantity}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">${item.total.toFixed(2)}</span>
                      <button onClick={() => removeItem(item.productId)} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-destructive"><X size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between">
              <button onClick={() => setStep(1)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">← Back</button>
              <button disabled={newOrder.items.length === 0} onClick={() => setStep(3)} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 bg-muted/30 rounded-xl space-y-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Supplier</span><span className="font-medium">{newOrder.supplierName}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Expected Delivery</span><span className="font-medium">{newOrder.expectedDelivery}</span></div>
              <div className="border-t border-border pt-2 space-y-2">
                {newOrder.items.map(item => (
                  <div key={item.productId} className="flex justify-between text-sm"><span>{item.productName} × {item.quantity}</span><span className="font-medium">${item.total.toFixed(2)}</span></div>
                ))}
              </div>
              <div className="border-t border-border pt-2 space-y-1 text-sm">
                <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>Tax ({state.companySettings.taxRate}%)</span><span>${(subtotal * state.companySettings.taxRate / 100).toFixed(2)}</span></div>
                <div className="flex justify-between text-foreground font-bold text-lg pt-1"><span>Total</span><span>${(subtotal * (1 + state.companySettings.taxRate / 100)).toFixed(2)}</span></div>
              </div>
            </div>
            <div className="flex justify-between">
              <button onClick={() => setStep(2)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">← Back</button>
              <button onClick={handleCreate} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 shadow-sm shadow-primary/25">✓ Create PO</button>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
};

export default Purchases;
