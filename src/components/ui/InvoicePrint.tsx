import React, { useRef } from 'react';
import type { OrderItem } from '@/data/mockData';

interface InvoicePrintProps {
  type: 'Sales Order' | 'Purchase Order';
  orderId: string;
  date: string;
  partyLabel: string;
  partyName: string;
  expectedDelivery?: string;
  status: string;
  items: OrderItem[];
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
  companyName: string;
  companyAddress: string;
}

const InvoicePrint: React.FC<InvoicePrintProps> = (props) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = ref.current;
    if (!content) return;
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>${props.type} — ${props.orderId}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Inter', -apple-system, sans-serif; color: #1a1a2e; background: #fff; padding: 40px; }
  .invoice { max-width: 760px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 3px solid #4F46E5; }
  .brand h1 { font-size: 28px; font-weight: 700; color: #4F46E5; margin-bottom: 4px; }
  .brand p { font-size: 12px; color: #6b7280; }
  .doc-info { text-align: right; }
  .doc-info h2 { font-size: 22px; font-weight: 700; color: #1a1a2e; text-transform: uppercase; letter-spacing: 1px; }
  .doc-info .id { font-size: 14px; color: #4F46E5; font-weight: 600; margin-top: 4px; }
  .doc-info .date { font-size: 12px; color: #6b7280; margin-top: 2px; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 32px; }
  .meta-box { background: #f8f9fc; border-radius: 8px; padding: 16px; }
  .meta-box .label { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; color: #9ca3af; font-weight: 600; margin-bottom: 6px; }
  .meta-box .value { font-size: 15px; font-weight: 600; color: #1a1a2e; }
  .meta-box .sub { font-size: 12px; color: #6b7280; margin-top: 2px; }
  .status-badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
  .status-pending, .status-draft, .status-sent { background: #fef3c7; color: #92400e; }
  .status-processing, .status-confirmed { background: #dbeafe; color: #1e40af; }
  .status-shipped { background: #e0e7ff; color: #3730a3; }
  .status-delivered, .status-received { background: #d1fae5; color: #065f46; }
  .status-cancelled { background: #fee2e2; color: #991b1b; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  thead th { background: #4F46E5; color: #fff; padding: 10px 16px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
  thead th:first-child { border-radius: 8px 0 0 0; text-align: left; }
  thead th:last-child { border-radius: 0 8px 0 0; }
  thead th:not(:first-child) { text-align: right; }
  tbody td { padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
  tbody td:first-child { font-weight: 500; }
  tbody td:not(:first-child) { text-align: right; }
  tbody tr:last-child td { border-bottom: 2px solid #e5e7eb; }
  tbody tr:nth-child(even) { background: #fafbfd; }
  .totals { display: flex; justify-content: flex-end; margin-bottom: 40px; }
  .totals-box { width: 280px; }
  .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; color: #6b7280; }
  .totals-row .val { color: #1a1a2e; font-weight: 500; }
  .totals-total { display: flex; justify-content: space-between; padding: 12px 0; margin-top: 8px; border-top: 2px solid #4F46E5; font-size: 20px; font-weight: 700; color: #1a1a2e; }
  .footer { text-align: center; padding-top: 32px; border-top: 1px solid #e5e7eb; }
  .footer p { font-size: 11px; color: #9ca3af; }
  .footer .thanks { font-size: 14px; color: #4F46E5; font-weight: 600; margin-bottom: 8px; }
  @media print { body { padding: 20px; } .no-print { display: none; } }
</style></head><body>
<div class="no-print" style="text-align:center;margin-bottom:20px;">
  <button onclick="window.print()" style="padding:10px 24px;background:#4F46E5;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;">🖨️ Print / Save as PDF</button>
  <button onclick="window.close()" style="padding:10px 24px;background:#e5e7eb;color:#374151;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;margin-left:8px;">Close</button>
</div>
${content.innerHTML}
</body></html>`);
    win.document.close();
  };

  const statusClass = `status-${props.status.toLowerCase()}`;

  return (
    <>
      <button
        onClick={handlePrint}
        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
      >
        🖨️ Print / PDF
      </button>

      <div ref={ref} style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <div className="invoice">
          <div className="header">
            <div className="brand">
              <h1>{props.companyName}</h1>
              <p>{props.companyAddress}</p>
            </div>
            <div className="doc-info">
              <h2>{props.type}</h2>
              <div className="id">{props.orderId}</div>
              <div className="date">Date: {props.date}</div>
            </div>
          </div>

          <div className="meta">
            <div className="meta-box">
              <div className="label">{props.partyLabel}</div>
              <div className="value">{props.partyName}</div>
            </div>
            <div className="meta-box">
              <div className="label">Status</div>
              <div style={{ marginTop: 4 }}>
                <span className={`status-badge ${statusClass}`}>{props.status}</span>
              </div>
              {props.expectedDelivery && (
                <div className="sub" style={{ marginTop: 8 }}>Expected: {props.expectedDelivery}</div>
              )}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th style={{ textAlign: 'left' }}>Product</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {props.items.map((item, i) => (
                <tr key={i}>
                  <td style={{ textAlign: 'center', color: '#9ca3af' }}>{i + 1}</td>
                  <td style={{ textAlign: 'left' }}>{item.productName}</td>
                  <td>{item.quantity}</td>
                  <td>${item.price.toFixed(2)}</td>
                  <td style={{ fontWeight: 600 }}>${item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="totals">
            <div className="totals-box">
              <div className="totals-row">
                <span>Subtotal</span>
                <span className="val">${props.subtotal.toFixed(2)}</span>
              </div>
              <div className="totals-row">
                <span>Tax ({props.taxRate}%)</span>
                <span className="val">${props.tax.toFixed(2)}</span>
              </div>
              <div className="totals-total">
                <span>Total</span>
                <span>${props.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="footer">
            <p className="thanks">Thank you for your business!</p>
            <p>Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p>{props.companyName} · {props.companyAddress}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default InvoicePrint;
