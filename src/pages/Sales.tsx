import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/ui/DataTable';
import KPICard from '@/components/ui/KPICard';
import Modal from '@/components/ui/Modal';
import StatusBadge from '@/components/ui/StatusBadge';
import { ShoppingCart, Clock, DollarSign, Plus, Eye, X, Check } from 'lucide-react';
import { toast } from 'sonner';
import InvoicePrint from '@/components/ui/InvoicePrint';
import type { SalesOrder, OrderItem } from '@/data/mockData';

const statusVariant = (s: string) => s === 'Delivered' ? 'success' : s === 'Cancelled' ? 'danger' : s === 'Pending' ? 'warning' : s === 'Shipped' ? 'info' : 'default';

const Sales: React.FC = () => {
  const { state, dispatch } = useERP();
  const [detailOrder, setDetailOrder] = useState<SalesOrder | null>(null);
  const [createModal, setCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [step, setStep] = useState(1);
  const [newOrder, setNewOrder] = useState({ customerId: '', customerName: '', items: [] as OrderItem[] });
  const [searchProduct, setSearchProduct] = useState('');
  const [addQty, setAddQty] = useState(1);

  const filteredOrders = state.salesOrders.filter(o => !filterStatus || o.status === filterStatus);
  const totalOrders = state.salesOrders.length;
  const pending = state.salesOrders.filter(o => o.status === 'Pending').length;
  const delivered = state.salesOrders.filter(o => o.status === 'Delivered').length;
  const thisMonthRevenue = state.salesOrders.filter(o => o.date.startsWith('2026-03')).reduce((a, b) => a + b.total, 0);

  const updateStatus = (order: SalesOrder, status: SalesOrder['status']) => {
    dispatch({ type: 'UPDATE_SALES_ORDER', payload: { ...order, status } });
    toast.success(`Order ${order.id} → ${status}`);
  };

  const handleCreateOrder = () => {
    if (newOrder.items.length === 0) { toast.error('Add at least one item'); return; }
    const subtotal = newOrder.items.reduce((a, b) => a + b.total, 0);
    const tax = subtotal * (state.companySettings.taxRate / 100);
    const order: SalesOrder = {
      id: `SO-${Date.now().toString(36).toUpperCase()}`,
      customerId: newOrder.customerId, customerName: newOrder.customerName,
      date: new Date().toISOString().split('T')[0], items: newOrder.items,
      subtotal: Math.round(subtotal * 100) / 100, tax: Math.round(tax * 100) / 100,
      total: Math.round((subtotal + tax) * 100) / 100, status: 'Pending',
    };
    dispatch({ type: 'ADD_SALES_ORDER', payload: order });
    toast.success('Sales order created!');
    setCreateModal(false); setStep(1); setNewOrder({ customerId: '', customerName: '', items: [] });
  };

  const addItemToOrder = (productId: string) => {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;
    if (addQty > product.stock) { toast.error(`Only ${product.stock} in stock`); return; }
    const existing = newOrder.items.find(i => i.productId === productId);
    if (existing) {
      setNewOrder(prev => ({ ...prev, items: prev.items.map(i => i.productId === productId ? { ...i, quantity: i.quantity + addQty, total: (i.quantity + addQty) * i.price } : i) }));
    } else {
      setNewOrder(prev => ({ ...prev, items: [...prev.items, { productId, productName: product.name, quantity: addQty, price: product.price, total: product.price * addQty }] }));
    }
    setAddQty(1); setSearchProduct('');
  };

  const removeItem = (productId: string) => {
    setNewOrder(prev => ({ ...prev, items: prev.items.filter(i => i.productId !== productId) }));
  };

  const columns = [
    { key: 'id', label: 'Order ID', sortable: true, render: (o: SalesOrder) => <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded font-semibold">{o.id}</span> },
    { key: 'customerName', label: 'Customer', sortable: true, render: (o: SalesOrder) => <span className="font-medium text-foreground">{o.customerName}</span> },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'items', label: 'Items', render: (o: SalesOrder) => <span className="text-muted-foreground">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</span> },
    { key: 'total', label: 'Total', sortable: true, render: (o: SalesOrder) => <span className="font-semibold text-foreground">${o.total.toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: (o: SalesOrder) => (
      <select value={o.status} onChange={e => updateStatus(o, e.target.value as SalesOrder['status'])} className="text-[11px] px-2 py-1 bg-muted border border-border rounded-lg text-foreground font-medium">
        {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    )},
    { key: 'actions', label: '', render: (o: SalesOrder) => (
      <button onClick={() => setDetailOrder(o)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
        <Eye size={16} />
      </button>
    )},
  ];

  const subtotal = newOrder.items.reduce((a, b) => a + b.total, 0);
  const tax = subtotal * (state.companySettings.taxRate / 100);

  return (
    <PageWrapper title="Sales Orders" subtitle="Manage customer orders & track revenue"
      actions={
        <button onClick={() => { setCreateModal(true); setStep(1); setNewOrder({ customerId: '', customerName: '', items: [] }); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm shadow-primary/25">
          <Plus size={16} /> New Order
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard title="Total Orders" value={String(totalOrders)} icon={ShoppingCart} />
        <KPICard title="Pending" value={String(pending)} icon={Clock} iconColor="text-warning" />
        <KPICard title="Delivered" value={String(delivered)} icon={Check} iconColor="text-success" />
        <KPICard title="This Month Revenue" value={`$${thisMonthRevenue.toLocaleString()}`} icon={DollarSign} iconColor="text-success" />
      </div>

      <DataTable columns={columns} data={filteredOrders} searchPlaceholder="Search orders..." searchKeys={['id', 'customerName']}
        filters={
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-xs bg-muted border border-border rounded-xl text-foreground font-medium">
            <option value="">All Statuses</option>
            {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        }
      />

      {/* Order Detail Modal */}
      <Modal open={!!detailOrder} onClose={() => setDetailOrder(null)} title={`Order ${detailOrder?.id}`} maxWidth="max-w-2xl">
        {detailOrder && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                ['Customer', detailOrder.customerName], ['Date', detailOrder.date],
                ['Status', null],
              ].map(([l, v], i) => (
                <div key={i}>
                  <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">{l}</span>
                  {v ? <p className="font-medium text-foreground">{v}</p> : (
                    <div><StatusBadge dot variant={statusVariant(detailOrder.status)}>{detailOrder.status}</StatusBadge></div>
                  )}
                </div>
              ))}
            </div>
            <div className="bg-muted/30 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border bg-muted/50"><th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Product</th><th className="text-right px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Qty</th><th className="text-right px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Price</th><th className="text-right px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Total</th></tr></thead>
                <tbody>
                  {detailOrder.items.map((item, i) => (
                    <tr key={i} className="border-b border-border last:border-0"><td className="px-4 py-2.5 font-medium text-foreground">{item.productName}</td><td className="text-right px-4 py-2.5">{item.quantity}</td><td className="text-right px-4 py-2.5">${item.price.toFixed(2)}</td><td className="text-right px-4 py-2.5 font-semibold">${item.total.toFixed(2)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-right space-y-1 text-sm">
              <p className="text-muted-foreground">Subtotal: <span className="text-foreground font-medium">${detailOrder.subtotal.toFixed(2)}</span></p>
              <p className="text-muted-foreground">Tax ({state.companySettings.taxRate}%): <span className="text-foreground font-medium">${detailOrder.tax.toFixed(2)}</span></p>
              <p className="text-lg font-bold text-foreground pt-1 border-t border-border">Total: ${detailOrder.total.toFixed(2)}</p>
            </div>
            <div className="flex justify-end pt-2">
              <InvoicePrint
                type="Sales Order"
                orderId={detailOrder.id}
                date={detailOrder.date}
                partyLabel="Customer"
                partyName={detailOrder.customerName}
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

      {/* Create Order Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Sales Order" maxWidth="max-w-2xl">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {['Customer', 'Products', 'Review'].map((s, i) => (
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
              <label className="block text-xs font-semibold text-foreground mb-1.5">Select Customer<span className="text-destructive ml-0.5">*</span></label>
              <select value={newOrder.customerId} onChange={e => {
                const c = state.customers.find(c => c.id === e.target.value);
                setNewOrder(prev => ({ ...prev, customerId: e.target.value, customerName: c?.name || '' }));
              }} className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground">
                <option value="">Choose a customer...</option>
                {state.customers.filter(c => c.status === 'Active').map(c => <option key={c.id} value={c.id}>{c.name} — {c.company || c.email}</option>)}
              </select>
            </div>
            {newOrder.customerId && (() => {
              const c = state.customers.find(c => c.id === newOrder.customerId);
              return c ? (
                <div className="p-3 bg-muted/50 rounded-xl text-sm space-y-1">
                  <p className="font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.email} · {c.phone}</p>
                  <p className="text-xs text-muted-foreground">{c.city}, {c.country} · <StatusBadge variant={c.type === 'VIP' ? 'gold' : c.type === 'Wholesale' ? 'info' : 'muted'}>{c.type}</StatusBadge></p>
                </div>
              ) : null;
            })()}
            <div className="flex justify-end">
              <button disabled={!newOrder.customerId} onClick={() => setStep(2)} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 disabled:opacity-40 transition-all">Next →</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input type="text" placeholder="Search products..." value={searchProduct} onChange={e => setSearchProduct(e.target.value)} className="flex-1 px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40" />
              <input type="number" min={1} value={addQty} onChange={e => setAddQty(Math.max(1, Number(e.target.value)))} className="w-20 px-3 py-2.5 bg-muted border border-border rounded-xl text-sm text-foreground text-center" placeholder="Qty" />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1 border border-border rounded-xl p-2">
              {state.products.filter(p => p.name.toLowerCase().includes(searchProduct.toLowerCase()) && p.stock > 0 && p.status !== 'Inactive').map(p => (
                <button key={p.id} onClick={() => addItemToOrder(p.id)} className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted text-sm transition-colors">
                  <span className="flex items-center gap-2"><span>{p.emoji}</span> {p.name} <span className="text-[10px] text-muted-foreground">({p.stock} in stock)</span></span>
                  <span className="font-medium">${p.price.toFixed(2)}</span>
                </button>
              ))}
            </div>
            {newOrder.items.length > 0 && (
              <div className="border border-border rounded-xl overflow-hidden">
                <div className="px-3 py-2 bg-muted/50 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Order Items ({newOrder.items.length})</div>
                {newOrder.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between px-3 py-2 border-t border-border">
                    <span className="text-sm font-medium">{item.productName} × {item.quantity}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">${item.total.toFixed(2)}</span>
                      <button onClick={() => removeItem(item.productId)} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-destructive"><X size={14} /></button>
                    </div>
                  </div>
                ))}
                <div className="px-3 py-2 bg-muted/30 border-t border-border text-right text-sm font-semibold">
                  Subtotal: ${subtotal.toFixed(2)}
                </div>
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
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Customer</span>
                <span className="font-medium text-foreground">{newOrder.customerName}</span>
              </div>
              <div className="border-t border-border pt-2 space-y-2">
                {newOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span>{item.productName} × {item.quantity}</span>
                    <span className="font-medium">${item.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-2 space-y-1 text-sm">
                <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>Tax ({state.companySettings.taxRate}%)</span><span>${tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-foreground font-bold text-lg pt-1"><span>Total</span><span>${(subtotal + tax).toFixed(2)}</span></div>
              </div>
            </div>
            <div className="flex justify-between">
              <button onClick={() => setStep(2)} className="px-4 py-2.5 text-sm font-medium text-muted-foreground bg-muted rounded-xl hover:bg-border">← Back</button>
              <button onClick={handleCreateOrder} className="px-5 py-2.5 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 shadow-sm shadow-primary/25">✓ Confirm Order</button>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
};

export default Sales;
