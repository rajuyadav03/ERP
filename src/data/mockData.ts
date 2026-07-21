// ═══════════════════════════════════════
// MOCK DATA FOR ERP APPLICATION
// ═══════════════════════════════════════

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'Admin' | 'Manager' | 'Employee';
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  description: string;
  price: number;
  costPrice: number;
  stock: number;
  minStockLevel: number;
  maxStockLevel: number;
  supplier: string;
  status: 'Active' | 'Inactive' | 'Low Stock';
  emoji: string;
  lastUpdated: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  city: string;
  country: string;
  type: 'Retail' | 'Wholesale' | 'VIP';
  status: 'Active' | 'Inactive';
  totalOrders: number;
  totalSpent: number;
  notes: string;
  joinDate: string;
}

export interface Supplier {
  id: string;
  company: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  paymentTerms: string;
  leadTime: number;
  rating: number;
  status: 'Active' | 'Inactive';
  productsSupplied: number;
  notes: string;
}

export interface SalesOrder {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  date: string;
  expectedDelivery: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'Draft' | 'Sent' | 'Confirmed' | 'Received' | 'Cancelled';
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  salary: number;
  joinDate: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract';
  manager: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  initials: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: 'Revenue' | 'Expense';
  reference: string;
  vendor?: string;
  status: 'Completed' | 'Pending' | 'Cancelled';
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'Add' | 'Remove' | 'Transfer';
  quantity: number;
  date: string;
  reference: string;
  notes: string;
}

// ── Users ──
export const mockUsers: User[] = [
  { id: 'u1', email: 'admin@erp.com', password: 'admin123', name: 'Alex Johnson', role: 'Admin' },
  { id: 'u2', email: 'manager@erp.com', password: 'manager123', name: 'Sarah Chen', role: 'Manager' },
  { id: 'u3', email: 'employee@erp.com', password: 'emp123', name: 'Mike Davis', role: 'Employee' },
];

// ── Products (25) ──
export const mockProducts: Product[] = [
  { id: 'p1', name: 'Wireless Bluetooth Headphones', sku: 'EL-001', category: 'Electronics', description: 'Premium noise-cancelling headphones', price: 149.99, costPrice: 65.00, stock: 45, minStockLevel: 10, maxStockLevel: 200, supplier: 'TechPro Supplies', status: 'Active', emoji: '🎧', lastUpdated: '2026-03-01' },
  { id: 'p2', name: 'USB-C Charging Cable', sku: 'EL-002', category: 'Electronics', description: 'Fast charging cable 2m', price: 19.99, costPrice: 5.50, stock: 230, minStockLevel: 50, maxStockLevel: 500, supplier: 'TechPro Supplies', status: 'Active', emoji: '🔌', lastUpdated: '2026-03-02' },
  { id: 'p3', name: 'Mechanical Keyboard', sku: 'EL-003', category: 'Electronics', description: 'RGB mechanical gaming keyboard', price: 89.99, costPrice: 38.00, stock: 8, minStockLevel: 15, maxStockLevel: 100, supplier: 'TechPro Supplies', status: 'Low Stock', emoji: '⌨️', lastUpdated: '2026-03-01' },
  { id: 'p4', name: '27" 4K Monitor', sku: 'EL-004', category: 'Electronics', description: 'Ultra-slim 4K IPS display', price: 449.99, costPrice: 220.00, stock: 18, minStockLevel: 5, maxStockLevel: 50, supplier: 'DisplayMax', status: 'Active', emoji: '🖥️', lastUpdated: '2026-02-28' },
  { id: 'p5', name: 'Wireless Mouse', sku: 'EL-005', category: 'Electronics', description: 'Ergonomic wireless mouse', price: 39.99, costPrice: 12.00, stock: 120, minStockLevel: 20, maxStockLevel: 300, supplier: 'TechPro Supplies', status: 'Active', emoji: '🖱️', lastUpdated: '2026-03-03' },
  { id: 'p6', name: 'Cotton T-Shirt Pack', sku: 'CL-001', category: 'Clothing', description: 'Premium cotton t-shirts (3 pack)', price: 34.99, costPrice: 12.00, stock: 85, minStockLevel: 20, maxStockLevel: 200, supplier: 'FashionWorks', status: 'Active', emoji: '👕', lastUpdated: '2026-03-01' },
  { id: 'p7', name: 'Denim Jeans', sku: 'CL-002', category: 'Clothing', description: 'Classic fit denim jeans', price: 59.99, costPrice: 22.00, stock: 62, minStockLevel: 15, maxStockLevel: 150, supplier: 'FashionWorks', status: 'Active', emoji: '👖', lastUpdated: '2026-02-25' },
  { id: 'p8', name: 'Running Shoes', sku: 'CL-003', category: 'Clothing', description: 'Lightweight running shoes', price: 79.99, costPrice: 30.00, stock: 3, minStockLevel: 10, maxStockLevel: 100, supplier: 'FashionWorks', status: 'Low Stock', emoji: '👟', lastUpdated: '2026-03-02' },
  { id: 'p9', name: 'Winter Jacket', sku: 'CL-004', category: 'Clothing', description: 'Insulated winter jacket', price: 129.99, costPrice: 50.00, stock: 41, minStockLevel: 10, maxStockLevel: 80, supplier: 'FashionWorks', status: 'Active', emoji: '🧥', lastUpdated: '2026-02-20' },
  { id: 'p10', name: 'Silk Tie', sku: 'CL-005', category: 'Clothing', description: 'Premium silk business tie', price: 29.99, costPrice: 8.00, stock: 0, minStockLevel: 10, maxStockLevel: 100, supplier: 'FashionWorks', status: 'Inactive', emoji: '👔', lastUpdated: '2026-01-15' },
  { id: 'p11', name: 'Organic Coffee Beans', sku: 'FB-001', category: 'Food & Beverage', description: 'Premium arabica beans 1kg', price: 24.99, costPrice: 10.00, stock: 95, minStockLevel: 25, maxStockLevel: 200, supplier: 'Global Foods Inc', status: 'Active', emoji: '☕', lastUpdated: '2026-03-03' },
  { id: 'p12', name: 'Green Tea Collection', sku: 'FB-002', category: 'Food & Beverage', description: 'Assorted green tea box (50 bags)', price: 14.99, costPrice: 5.00, stock: 150, minStockLevel: 30, maxStockLevel: 300, supplier: 'Global Foods Inc', status: 'Active', emoji: '🍵', lastUpdated: '2026-03-01' },
  { id: 'p13', name: 'Protein Bars Box', sku: 'FB-003', category: 'Food & Beverage', description: 'High-protein snack bars (12 pack)', price: 19.99, costPrice: 8.00, stock: 5, minStockLevel: 20, maxStockLevel: 150, supplier: 'Global Foods Inc', status: 'Low Stock', emoji: '🍫', lastUpdated: '2026-03-02' },
  { id: 'p14', name: 'Sparkling Water Case', sku: 'FB-004', category: 'Food & Beverage', description: 'Natural sparkling water (24 cans)', price: 12.99, costPrice: 4.50, stock: 200, minStockLevel: 40, maxStockLevel: 400, supplier: 'Global Foods Inc', status: 'Active', emoji: '💧', lastUpdated: '2026-02-28' },
  { id: 'p15', name: 'Dark Chocolate Box', sku: 'FB-005', category: 'Food & Beverage', description: 'Belgian dark chocolate assortment', price: 18.99, costPrice: 7.00, stock: 72, minStockLevel: 15, maxStockLevel: 120, supplier: 'Global Foods Inc', status: 'Active', emoji: '🍫', lastUpdated: '2026-03-01' },
  { id: 'p16', name: 'A4 Copy Paper', sku: 'OS-001', category: 'Office Supplies', description: 'Premium A4 paper (5 reams)', price: 29.99, costPrice: 14.00, stock: 180, minStockLevel: 30, maxStockLevel: 500, supplier: 'OfficeMax Supplies', status: 'Active', emoji: '📄', lastUpdated: '2026-03-03' },
  { id: 'p17', name: 'Ballpoint Pen Set', sku: 'OS-002', category: 'Office Supplies', description: 'Premium ballpoint pens (10 pack)', price: 9.99, costPrice: 2.50, stock: 300, minStockLevel: 50, maxStockLevel: 600, supplier: 'OfficeMax Supplies', status: 'Active', emoji: '🖊️', lastUpdated: '2026-03-01' },
  { id: 'p18', name: 'Desk Organizer', sku: 'OS-003', category: 'Office Supplies', description: 'Multi-compartment desk organizer', price: 24.99, costPrice: 9.00, stock: 55, minStockLevel: 10, maxStockLevel: 80, supplier: 'OfficeMax Supplies', status: 'Active', emoji: '📦', lastUpdated: '2026-02-20' },
  { id: 'p19', name: 'Whiteboard Markers', sku: 'OS-004', category: 'Office Supplies', description: 'Dry-erase markers (8 colors)', price: 7.99, costPrice: 2.00, stock: 4, minStockLevel: 20, maxStockLevel: 200, supplier: 'OfficeMax Supplies', status: 'Low Stock', emoji: '🖍️', lastUpdated: '2026-03-02' },
  { id: 'p20', name: 'Sticky Notes Pack', sku: 'OS-005', category: 'Office Supplies', description: 'Assorted sticky notes (12 pads)', price: 6.99, costPrice: 1.80, stock: 220, minStockLevel: 40, maxStockLevel: 400, supplier: 'OfficeMax Supplies', status: 'Active', emoji: '📝', lastUpdated: '2026-03-03' },
  { id: 'p21', name: 'Industrial Drill Press', sku: 'MC-001', category: 'Machinery', description: 'Heavy-duty floor drill press', price: 899.99, costPrice: 420.00, stock: 7, minStockLevel: 3, maxStockLevel: 15, supplier: 'HeavyTech Industries', status: 'Active', emoji: '🔧', lastUpdated: '2026-02-15' },
  { id: 'p22', name: 'CNC Milling Machine', sku: 'MC-002', category: 'Machinery', description: 'Precision CNC milling machine', price: 4599.99, costPrice: 2200.00, stock: 2, minStockLevel: 1, maxStockLevel: 5, supplier: 'HeavyTech Industries', status: 'Active', emoji: '⚙️', lastUpdated: '2026-01-30' },
  { id: 'p23', name: 'Air Compressor', sku: 'MC-003', category: 'Machinery', description: '60-gallon industrial air compressor', price: 649.99, costPrice: 300.00, stock: 0, minStockLevel: 2, maxStockLevel: 10, supplier: 'HeavyTech Industries', status: 'Inactive', emoji: '🌀', lastUpdated: '2026-02-10' },
  { id: 'p24', name: 'Welding Machine', sku: 'MC-004', category: 'Machinery', description: 'MIG welding machine 200A', price: 399.99, costPrice: 180.00, stock: 12, minStockLevel: 3, maxStockLevel: 20, supplier: 'HeavyTech Industries', status: 'Active', emoji: '🔥', lastUpdated: '2026-03-01' },
  { id: 'p25', name: 'Laser Cutter', sku: 'MC-005', category: 'Machinery', description: 'CO2 laser cutting machine', price: 2999.99, costPrice: 1400.00, stock: 1, minStockLevel: 1, maxStockLevel: 5, supplier: 'HeavyTech Industries', status: 'Low Stock', emoji: '✂️', lastUpdated: '2026-02-28' },
];

// ── Customers (20) ──
export const mockCustomers: Customer[] = [
  { id: 'c1', name: 'John Smith', email: 'john.smith@email.com', phone: '+1-555-0101', company: 'Smith Industries', address: '123 Main St', city: 'New York', country: 'USA', type: 'VIP', status: 'Active', totalOrders: 24, totalSpent: 18750.00, notes: 'Priority customer', joinDate: '2024-06-15' },
  { id: 'c2', name: 'Emily Brown', email: 'emily.b@email.com', phone: '+1-555-0102', company: 'BrownCo', address: '456 Oak Ave', city: 'Chicago', country: 'USA', type: 'Wholesale', status: 'Active', totalOrders: 18, totalSpent: 32400.00, notes: 'Bulk orders', joinDate: '2024-08-20' },
  { id: 'c3', name: 'David Lee', email: 'david.lee@email.com', phone: '+1-555-0103', company: 'Lee Enterprises', address: '789 Pine Rd', city: 'Los Angeles', country: 'USA', type: 'VIP', status: 'Active', totalOrders: 31, totalSpent: 45200.00, notes: '', joinDate: '2024-03-10' },
  { id: 'c4', name: 'Sophie Martin', email: 'sophie.m@email.com', phone: '+44-20-7946-0104', company: 'Martin Ltd', address: '10 King St', city: 'London', country: 'UK', type: 'Wholesale', status: 'Active', totalOrders: 12, totalSpent: 15600.00, notes: 'International orders', joinDate: '2024-09-05' },
  { id: 'c5', name: 'Carlos Garcia', email: 'carlos.g@email.com', phone: '+34-91-555-0105', company: '', address: '25 Gran Via', city: 'Madrid', country: 'Spain', type: 'Retail', status: 'Active', totalOrders: 5, totalSpent: 890.00, notes: '', joinDate: '2025-01-20' },
  { id: 'c6', name: 'Anna Kowalski', email: 'anna.k@email.com', phone: '+48-22-555-0106', company: 'Kowalski Trading', address: '15 Nowy Swiat', city: 'Warsaw', country: 'Poland', type: 'Wholesale', status: 'Active', totalOrders: 9, totalSpent: 8900.00, notes: '', joinDate: '2024-11-12' },
  { id: 'c7', name: 'James Wilson', email: 'james.w@email.com', phone: '+1-555-0107', company: 'Wilson & Sons', address: '88 Broadway', city: 'Boston', country: 'USA', type: 'VIP', status: 'Active', totalOrders: 28, totalSpent: 52100.00, notes: 'Top client', joinDate: '2024-02-01' },
  { id: 'c8', name: 'Yuki Tanaka', email: 'yuki.t@email.com', phone: '+81-3-5555-0108', company: 'Tanaka Corp', address: '5-1 Ginza', city: 'Tokyo', country: 'Japan', type: 'Wholesale', status: 'Active', totalOrders: 15, totalSpent: 28500.00, notes: 'Asian market', joinDate: '2024-07-08' },
  { id: 'c9', name: 'Maria Santos', email: 'maria.s@email.com', phone: '+55-11-5555-0109', company: '', address: '300 Paulista Ave', city: 'São Paulo', country: 'Brazil', type: 'Retail', status: 'Active', totalOrders: 3, totalSpent: 450.00, notes: '', joinDate: '2025-02-14' },
  { id: 'c10', name: 'Robert Taylor', email: 'robert.t@email.com', phone: '+1-555-0110', company: 'Taylor Group', address: '42 Sunset Blvd', city: 'San Francisco', country: 'USA', type: 'VIP', status: 'Active', totalOrders: 22, totalSpent: 38700.00, notes: 'Tech industry', joinDate: '2024-04-22' },
  { id: 'c11', name: 'Laura Fischer', email: 'laura.f@email.com', phone: '+49-30-5555-0111', company: 'Fischer GmbH', address: '12 Unter den Linden', city: 'Berlin', country: 'Germany', type: 'Wholesale', status: 'Active', totalOrders: 8, totalSpent: 12300.00, notes: '', joinDate: '2024-10-30' },
  { id: 'c12', name: 'Chen Wei', email: 'chen.w@email.com', phone: '+86-10-5555-0112', company: 'Wei Imports', address: '88 Wangfujing', city: 'Beijing', country: 'China', type: 'Wholesale', status: 'Active', totalOrders: 20, totalSpent: 41000.00, notes: 'Large volume', joinDate: '2024-05-18' },
  { id: 'c13', name: 'Ahmed Hassan', email: 'ahmed.h@email.com', phone: '+971-4-555-0113', company: 'Hassan Trading', address: '55 Sheikh Zayed Rd', city: 'Dubai', country: 'UAE', type: 'VIP', status: 'Active', totalOrders: 16, totalSpent: 29800.00, notes: '', joinDate: '2024-06-30' },
  { id: 'c14', name: 'Lisa Anderson', email: 'lisa.a@email.com', phone: '+1-555-0114', company: '', address: '77 Elm St', city: 'Denver', country: 'USA', type: 'Retail', status: 'Inactive', totalOrders: 2, totalSpent: 189.00, notes: 'Inactive since Jan', joinDate: '2025-01-05' },
  { id: 'c15', name: 'Pierre Dubois', email: 'pierre.d@email.com', phone: '+33-1-5555-0115', company: 'Dubois & Fils', address: '22 Champs-Élysées', city: 'Paris', country: 'France', type: 'Wholesale', status: 'Active', totalOrders: 11, totalSpent: 16700.00, notes: '', joinDate: '2024-08-15' },
  { id: 'c16', name: 'Priya Patel', email: 'priya.p@email.com', phone: '+91-22-5555-0116', company: 'Patel Enterprises', address: '100 MG Road', city: 'Mumbai', country: 'India', type: 'Wholesale', status: 'Active', totalOrders: 14, totalSpent: 22100.00, notes: '', joinDate: '2024-07-22' },
  { id: 'c17', name: 'Tom Harris', email: 'tom.h@email.com', phone: '+1-555-0117', company: '', address: '33 Lake Shore Dr', city: 'Miami', country: 'USA', type: 'Retail', status: 'Active', totalOrders: 7, totalSpent: 1250.00, notes: '', joinDate: '2025-01-30' },
  { id: 'c18', name: 'Nina Petrov', email: 'nina.p@email.com', phone: '+7-495-555-0118', company: 'Petrov Solutions', address: '18 Tverskaya', city: 'Moscow', country: 'Russia', type: 'Wholesale', status: 'Inactive', totalOrders: 4, totalSpent: 5600.00, notes: 'On hold', joinDate: '2024-12-01' },
  { id: 'c19', name: 'Oscar Nilsson', email: 'oscar.n@email.com', phone: '+46-8-555-0119', company: 'Nilsson AB', address: '7 Kungsgatan', city: 'Stockholm', country: 'Sweden', type: 'Retail', status: 'Active', totalOrders: 6, totalSpent: 980.00, notes: '', joinDate: '2025-02-01' },
  { id: 'c20', name: 'Grace Kim', email: 'grace.k@email.com', phone: '+82-2-555-0120', company: 'Kim Corp', address: '50 Gangnam-daero', city: 'Seoul', country: 'South Korea', type: 'VIP', status: 'Active', totalOrders: 19, totalSpent: 34200.00, notes: 'Premium client', joinDate: '2024-04-10' },
];

// ── Suppliers (12) ──
export const mockSuppliers: Supplier[] = [
  { id: 's1', company: 'TechPro Supplies', contact: 'Mark Johnson', email: 'mark@techpro.com', phone: '+1-555-1001', address: '500 Tech Park, San Jose, CA', paymentTerms: 'Net 30', leadTime: 7, rating: 5, status: 'Active', productsSupplied: 5, notes: 'Preferred electronics supplier' },
  { id: 's2', company: 'FashionWorks', contact: 'Rachel Green', email: 'rachel@fashionworks.com', phone: '+1-555-1002', address: '120 Fashion Ave, New York, NY', paymentTerms: 'Net 45', leadTime: 14, rating: 4, status: 'Active', productsSupplied: 5, notes: 'Seasonal inventory' },
  { id: 's3', company: 'Global Foods Inc', contact: 'Tony Romano', email: 'tony@globalfoods.com', phone: '+1-555-1003', address: '88 Harvest Rd, Portland, OR', paymentTerms: 'Net 15', leadTime: 3, rating: 5, status: 'Active', productsSupplied: 5, notes: 'Fast delivery' },
  { id: 's4', company: 'OfficeMax Supplies', contact: 'Linda Park', email: 'linda@officemax.com', phone: '+1-555-1004', address: '200 Commerce St, Dallas, TX', paymentTerms: 'Net 30', leadTime: 5, rating: 4, status: 'Active', productsSupplied: 5, notes: '' },
  { id: 's5', company: 'HeavyTech Industries', contact: 'Frank Mueller', email: 'frank@heavytech.com', phone: '+49-89-555-1005', address: '45 Industrial Park, Munich, Germany', paymentTerms: 'Net 60', leadTime: 21, rating: 4, status: 'Active', productsSupplied: 5, notes: 'International shipping' },
  { id: 's6', company: 'DisplayMax', contact: 'Kevin Chen', email: 'kevin@displaymax.com', phone: '+886-2-555-1006', address: '80 Tech Blvd, Taipei, Taiwan', paymentTerms: 'Net 30', leadTime: 10, rating: 3, status: 'Active', productsSupplied: 1, notes: 'Monitor specialist' },
  { id: 's7', company: 'PackagePro', contact: 'Diana Ross', email: 'diana@packagepro.com', phone: '+1-555-1007', address: '55 Warehouse Dr, Memphis, TN', paymentTerms: 'Net 15', leadTime: 2, rating: 5, status: 'Active', productsSupplied: 0, notes: 'Packaging materials' },
  { id: 's8', company: 'EcoMaterials Co', contact: 'Sam Green', email: 'sam@ecomat.com', phone: '+1-555-1008', address: '30 Sustainability Way, Austin, TX', paymentTerms: 'Net 30', leadTime: 8, rating: 4, status: 'Active', productsSupplied: 0, notes: 'Eco-friendly materials' },
  { id: 's9', company: 'QuickShip Logistics', contact: 'Raj Kapoor', email: 'raj@quickship.com', phone: '+91-22-555-1009', address: '12 Logistics Hub, Mumbai, India', paymentTerms: 'Net 45', leadTime: 18, rating: 3, status: 'Active', productsSupplied: 0, notes: '' },
  { id: 's10', company: 'SafetyFirst Gear', contact: 'Bill Cooper', email: 'bill@safetyfirst.com', phone: '+1-555-1010', address: '90 Safety Lane, Detroit, MI', paymentTerms: 'Net 30', leadTime: 6, rating: 4, status: 'Active', productsSupplied: 0, notes: 'PPE supplier' },
  { id: 's11', company: 'Vintage Textiles', contact: 'Emma Watson', email: 'emma@vintagetextiles.com', phone: '+44-20-555-1011', address: '5 Mill Rd, Manchester, UK', paymentTerms: 'Net 60', leadTime: 20, rating: 2, status: 'Inactive', productsSupplied: 0, notes: 'No longer active' },
  { id: 's12', company: 'SmartParts Inc', contact: 'Leo Zhang', email: 'leo@smartparts.com', phone: '+86-21-555-1012', address: '100 Innovation Dr, Shanghai, China', paymentTerms: 'Net 45', leadTime: 15, rating: 4, status: 'Active', productsSupplied: 0, notes: 'Component parts' },
];

// ── Sales Orders (30) ──
const generateOrders = (): SalesOrder[] => {
  const statuses: SalesOrder['status'][] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const orders: SalesOrder[] = [];
  
  for (let i = 1; i <= 30; i++) {
    const custIdx = (i - 1) % 20;
    const cust = mockCustomers[custIdx];
    const numItems = 1 + (i % 4);
    const items: OrderItem[] = [];
    
    for (let j = 0; j < numItems; j++) {
      const prodIdx = (i + j * 3) % 25;
      const prod = mockProducts[prodIdx];
      const qty = 1 + (j % 5);
      items.push({
        productId: prod.id,
        productName: prod.name,
        quantity: qty,
        price: prod.price,
        total: prod.price * qty,
      });
    }
    
    const subtotal = items.reduce((a, b) => a + b.total, 0);
    const tax = subtotal * 0.1;
    const month = String(1 + (i % 6)).padStart(2, '0');
    const day = String(1 + (i % 28)).padStart(2, '0');
    
    orders.push({
      id: `SO-${String(1000 + i)}`,
      customerId: cust.id,
      customerName: cust.name,
      date: `2026-${month}-${day}`,
      items,
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: Math.round((subtotal + tax) * 100) / 100,
      status: statuses[i % 5],
    });
  }
  return orders;
};

export const mockSalesOrders: SalesOrder[] = generateOrders();

// ── Purchase Orders (15) ──
const generatePurchaseOrders = (): PurchaseOrder[] => {
  const statuses: PurchaseOrder['status'][] = ['Draft', 'Sent', 'Confirmed', 'Received', 'Cancelled'];
  const orders: PurchaseOrder[] = [];
  
  for (let i = 1; i <= 15; i++) {
    const suppIdx = (i - 1) % 12;
    const supp = mockSuppliers[suppIdx];
    const numItems = 1 + (i % 3);
    const items: OrderItem[] = [];
    
    for (let j = 0; j < numItems; j++) {
      const prodIdx = (i * 2 + j) % 25;
      const prod = mockProducts[prodIdx];
      const qty = 10 + (i * 5) % 50;
      items.push({
        productId: prod.id,
        productName: prod.name,
        quantity: qty,
        price: prod.costPrice,
        total: prod.costPrice * qty,
      });
    }
    
    const subtotal = items.reduce((a, b) => a + b.total, 0);
    const tax = subtotal * 0.1;
    const month = String(1 + (i % 6)).padStart(2, '0');
    const day = String(1 + (i % 28)).padStart(2, '0');
    
    orders.push({
      id: `PO-${String(2000 + i)}`,
      supplierId: supp.id,
      supplierName: supp.company,
      date: `2026-${month}-${day}`,
      expectedDelivery: `2026-${month}-${String(Math.min(28, parseInt(day) + supp.leadTime)).padStart(2, '0')}`,
      items,
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: Math.round((subtotal + tax) * 100) / 100,
      status: statuses[i % 5],
    });
  }
  return orders;
};

export const mockPurchaseOrders: PurchaseOrder[] = generatePurchaseOrders();

// ── Employees (38) ──
const departments = ['HR', 'Finance', 'Sales', 'Operations', 'IT', 'Management'];
const positions: Record<string, string[]> = {
  HR: ['HR Director', 'HR Manager', 'Recruiter', 'HR Specialist', 'Payroll Analyst', 'HR Coordinator'],
  Finance: ['CFO', 'Finance Manager', 'Accountant', 'Financial Analyst', 'Accounts Payable', 'Auditor'],
  Sales: ['Sales Director', 'Sales Manager', 'Account Executive', 'Sales Rep', 'Business Dev', 'Sales Coordinator', 'Key Account Manager'],
  Operations: ['COO', 'Operations Manager', 'Supply Chain Analyst', 'Logistics Coordinator', 'Warehouse Supervisor', 'Quality Analyst', 'Inventory Manager'],
  IT: ['CTO', 'IT Manager', 'Software Engineer', 'DevOps Engineer', 'System Admin', 'Data Analyst', 'Security Specialist'],
  Management: ['CEO', 'VP of Operations', 'VP of Sales', 'General Manager', 'Project Manager'],
};

const names = [
  'Alex Johnson', 'Sarah Chen', 'Mike Davis', 'Jessica Thompson', 'Ryan Martinez',
  'Amanda Wilson', 'Chris Lee', 'Nicole Brown', 'Daniel Kim', 'Olivia Taylor',
  'Brian Garcia', 'Megan Anderson', 'Kevin Patel', 'Stephanie White', 'Jason Moore',
  'Laura Rodriguez', 'Eric Hall', 'Ashley Clark', 'Nathan Scott', 'Rachel Young',
  'Tyler King', 'Samantha Wright', 'Justin Green', 'Katherine Baker', 'Andrew Adams',
  'Melissa Turner', 'Patrick Nelson', 'Brittany Campbell', 'Sean Murphy', 'Christina Roberts',
  'Derek Phillips', 'Heather Evans', 'Brandon Torres', 'Vanessa Collins', 'Gregory Stewart',
  'Danielle Morris', 'Jeffrey Sanchez', 'Courtney Reed',
];

export const mockEmployees: Employee[] = names.map((name, i) => {
  const deptIdx = i % 6;
  const dept = departments[deptIdx];
  const posArr = positions[dept];
  const pos = posArr[i % posArr.length];
  const initials = name.split(' ').map(n => n[0]).join('');
  const baseSalary = dept === 'Management' ? 90000 : dept === 'IT' ? 75000 : 55000;
  const salary = baseSalary + (i * 1500) % 30000;
  const joinYear = 2022 + (i % 4);
  const joinMonth = String(1 + (i % 12)).padStart(2, '0');
  
  return {
    id: `e${i + 1}`,
    name,
    email: `${name.split(' ')[0].toLowerCase()}.${name.split(' ')[1].toLowerCase()}@erp.com`,
    phone: `+1-555-${String(2000 + i).padStart(4, '0')}`,
    department: dept,
    position: pos,
    salary,
    joinDate: `${joinYear}-${joinMonth}-15`,
    employmentType: i % 7 === 0 ? 'Contract' : i % 5 === 0 ? 'Part-time' : 'Full-time' as Employee['employmentType'],
    manager: i < 6 ? '' : names[i % 6],
    status: i === 36 ? 'Terminated' : i === 33 ? 'On Leave' : 'Active' as Employee['status'],
    initials,
  };
});

// ── Transactions (40) ──
export const mockTransactions: Transaction[] = [
  { id: 't1', date: '2026-03-01', description: 'Product Sales - Electronics', category: 'Sales', amount: 12500, type: 'Revenue', reference: 'SO-1001', status: 'Completed' },
  { id: 't2', date: '2026-03-01', description: 'Monthly Rent', category: 'Rent', amount: 5500, type: 'Expense', reference: 'EXP-001', vendor: 'Commercial Properties LLC', status: 'Completed' },
  { id: 't3', date: '2026-03-02', description: 'Product Sales - Clothing', category: 'Sales', amount: 8900, type: 'Revenue', reference: 'SO-1005', status: 'Completed' },
  { id: 't4', date: '2026-03-02', description: 'Employee Salaries', category: 'Salaries', amount: 42000, type: 'Expense', reference: 'PAY-MAR', vendor: 'Payroll', status: 'Completed' },
  { id: 't5', date: '2026-03-03', description: 'Consulting Services', category: 'Services', amount: 7500, type: 'Revenue', reference: 'SVC-101', status: 'Completed' },
  { id: 't6', date: '2026-03-03', description: 'Utility Bills', category: 'Utilities', amount: 1200, type: 'Expense', reference: 'UTL-MAR', vendor: 'City Power Co', status: 'Completed' },
  { id: 't7', date: '2026-03-04', description: 'Wholesale Order - Kim Corp', category: 'Sales', amount: 18200, type: 'Revenue', reference: 'SO-1010', status: 'Completed' },
  { id: 't8', date: '2026-03-04', description: 'Marketing Campaign', category: 'Marketing', amount: 3500, type: 'Expense', reference: 'MKT-Q1', vendor: 'AdAgency Pro', status: 'Completed' },
  { id: 't9', date: '2026-03-05', description: 'Product Sales - F&B', category: 'Sales', amount: 5600, type: 'Revenue', reference: 'SO-1012', status: 'Completed' },
  { id: 't10', date: '2026-03-05', description: 'Office Supplies Purchase', category: 'Supplies', amount: 850, type: 'Expense', reference: 'PO-2001', vendor: 'OfficeMax Supplies', status: 'Completed' },
  { id: 't11', date: '2026-02-28', description: 'Monthly Sales - All Categories', category: 'Sales', amount: 32000, type: 'Revenue', reference: 'SO-FEB', status: 'Completed' },
  { id: 't12', date: '2026-02-28', description: 'Insurance Premium', category: 'Other', amount: 2200, type: 'Expense', reference: 'INS-Q1', vendor: 'SafeGuard Insurance', status: 'Completed' },
  { id: 't13', date: '2026-02-25', description: 'Service Revenue', category: 'Services', amount: 4800, type: 'Revenue', reference: 'SVC-098', status: 'Completed' },
  { id: 't14', date: '2026-02-25', description: 'Travel Expenses', category: 'Travel', amount: 1800, type: 'Expense', reference: 'TRV-015', vendor: 'Various', status: 'Completed' },
  { id: 't15', date: '2026-02-20', description: 'Machinery Sales', category: 'Sales', amount: 24500, type: 'Revenue', reference: 'SO-1020', status: 'Completed' },
  { id: 't16', date: '2026-02-20', description: 'Equipment Maintenance', category: 'Supplies', amount: 950, type: 'Expense', reference: 'MNT-008', vendor: 'HeavyTech Industries', status: 'Completed' },
  { id: 't17', date: '2026-02-15', description: 'Online Sales', category: 'Sales', amount: 15800, type: 'Revenue', reference: 'SO-WEB', status: 'Completed' },
  { id: 't18', date: '2026-02-15', description: 'Monthly Rent', category: 'Rent', amount: 5500, type: 'Expense', reference: 'EXP-FEB', vendor: 'Commercial Properties LLC', status: 'Completed' },
  { id: 't19', date: '2026-02-10', description: 'Consulting Revenue', category: 'Services', amount: 6200, type: 'Revenue', reference: 'SVC-095', status: 'Completed' },
  { id: 't20', date: '2026-02-10', description: 'Software Subscriptions', category: 'Supplies', amount: 1500, type: 'Expense', reference: 'SUB-FEB', vendor: 'Various SaaS', status: 'Completed' },
  { id: 't21', date: '2026-02-01', description: 'Employee Salaries', category: 'Salaries', amount: 42000, type: 'Expense', reference: 'PAY-FEB', vendor: 'Payroll', status: 'Completed' },
  { id: 't22', date: '2026-01-30', description: 'January Sales Total', category: 'Sales', amount: 28900, type: 'Revenue', reference: 'SO-JAN', status: 'Completed' },
  { id: 't23', date: '2026-01-30', description: 'Marketing Campaign Q4', category: 'Marketing', amount: 4200, type: 'Expense', reference: 'MKT-Q4', vendor: 'AdAgency Pro', status: 'Completed' },
  { id: 't24', date: '2026-01-25', description: 'Service Contracts', category: 'Services', amount: 9500, type: 'Revenue', reference: 'SVC-090', status: 'Completed' },
  { id: 't25', date: '2026-01-20', description: 'Utility Bills', category: 'Utilities', amount: 1350, type: 'Expense', reference: 'UTL-JAN', vendor: 'City Power Co', status: 'Completed' },
  { id: 't26', date: '2026-01-15', description: 'Wholesale Orders', category: 'Sales', amount: 21000, type: 'Revenue', reference: 'SO-1025', status: 'Completed' },
  { id: 't27', date: '2026-01-15', description: 'Monthly Rent', category: 'Rent', amount: 5500, type: 'Expense', reference: 'EXP-JAN', vendor: 'Commercial Properties LLC', status: 'Completed' },
  { id: 't28', date: '2026-01-10', description: 'Product Refund', category: 'Refunds', amount: -1200, type: 'Revenue', reference: 'REF-005', status: 'Completed' },
  { id: 't29', date: '2026-01-10', description: 'Employee Salaries', category: 'Salaries', amount: 42000, type: 'Expense', reference: 'PAY-JAN', vendor: 'Payroll', status: 'Completed' },
  { id: 't30', date: '2026-01-05', description: 'Electronics Sales', category: 'Sales', amount: 16800, type: 'Revenue', reference: 'SO-1028', status: 'Completed' },
  { id: 't31', date: '2025-12-30', description: 'December Sales', category: 'Sales', amount: 35000, type: 'Revenue', reference: 'SO-DEC', status: 'Completed' },
  { id: 't32', date: '2025-12-30', description: 'Year-end Bonus', category: 'Salaries', amount: 15000, type: 'Expense', reference: 'BON-DEC', vendor: 'Payroll', status: 'Completed' },
  { id: 't33', date: '2025-12-15', description: 'Service Revenue', category: 'Services', amount: 5500, type: 'Revenue', reference: 'SVC-085', status: 'Completed' },
  { id: 't34', date: '2025-12-15', description: 'Monthly Rent', category: 'Rent', amount: 5500, type: 'Expense', reference: 'EXP-DEC', vendor: 'Commercial Properties LLC', status: 'Completed' },
  { id: 't35', date: '2025-11-30', description: 'November Sales', category: 'Sales', amount: 29500, type: 'Revenue', reference: 'SO-NOV', status: 'Completed' },
  { id: 't36', date: '2025-11-15', description: 'Equipment Purchase', category: 'Supplies', amount: 8500, type: 'Expense', reference: 'PO-2010', vendor: 'HeavyTech Industries', status: 'Completed' },
  { id: 't37', date: '2025-10-31', description: 'October Sales', category: 'Sales', amount: 26800, type: 'Revenue', reference: 'SO-OCT', status: 'Completed' },
  { id: 't38', date: '2026-03-06', description: 'Pending Order Payment', category: 'Sales', amount: 4200, type: 'Revenue', reference: 'SO-1030', status: 'Pending' },
  { id: 't39', date: '2026-03-06', description: 'Catering Service', category: 'Other', amount: 680, type: 'Expense', reference: 'EVT-001', vendor: 'GoodEats Catering', status: 'Pending' },
  { id: 't40', date: '2026-03-07', description: 'Cancelled Refund', category: 'Refunds', amount: -500, type: 'Revenue', reference: 'REF-006', status: 'Cancelled' },
];

// ── Stock Movements ──
export const mockStockMovements: StockMovement[] = [
  { id: 'sm1', productId: 'p1', productName: 'Wireless Bluetooth Headphones', type: 'Add', quantity: 50, date: '2026-03-01', reference: 'PO-2001', notes: 'Restocked from TechPro' },
  { id: 'sm2', productId: 'p3', productName: 'Mechanical Keyboard', type: 'Remove', quantity: 12, date: '2026-03-01', reference: 'SO-1001', notes: 'Sold via sales order' },
  { id: 'sm3', productId: 'p8', productName: 'Running Shoes', type: 'Remove', quantity: 7, date: '2026-03-02', reference: 'SO-1005', notes: 'Wholesale order' },
  { id: 'sm4', productId: 'p11', productName: 'Organic Coffee Beans', type: 'Add', quantity: 100, date: '2026-03-02', reference: 'PO-2003', notes: 'Monthly restock' },
  { id: 'sm5', productId: 'p13', productName: 'Protein Bars Box', type: 'Remove', quantity: 15, date: '2026-03-02', reference: 'SO-1008', notes: 'Retail order' },
  { id: 'sm6', productId: 'p19', productName: 'Whiteboard Markers', type: 'Remove', quantity: 16, date: '2026-03-03', reference: 'SO-1012', notes: 'Office supply order' },
  { id: 'sm7', productId: 'p5', productName: 'Wireless Mouse', type: 'Transfer', quantity: 30, date: '2026-03-03', reference: 'TR-001', notes: 'Transfer to warehouse B' },
  { id: 'sm8', productId: 'p16', productName: 'A4 Copy Paper', type: 'Add', quantity: 200, date: '2026-03-03', reference: 'PO-2004', notes: 'Bulk restock' },
];

// ── Chart Data ──
export const monthlyRevenueExpenses = [
  { month: 'Oct', revenue: 26800, expenses: 18500 },
  { month: 'Nov', revenue: 35000, expenses: 22000 },
  { month: 'Dec', revenue: 40500, expenses: 26000 },
  { month: 'Jan', revenue: 75200, expenses: 54550 },
  { month: 'Feb', revenue: 87200, expenses: 55300 },
  { month: 'Mar', revenue: 52700, expenses: 11730 },
];

export const salesByCategory = [
  { name: 'Electronics', value: 35, fill: 'hsl(239, 84%, 67%)' },
  { name: 'Clothing', value: 20, fill: 'hsl(160, 84%, 39%)' },
  { name: 'Food & Beverage', value: 18, fill: 'hsl(38, 92%, 50%)' },
  { name: 'Office Supplies', value: 15, fill: 'hsl(280, 67%, 55%)' },
  { name: 'Machinery', value: 12, fill: 'hsl(0, 84%, 60%)' },
];

export const monthlyOrders = [
  { month: 'Oct', orders: 18 },
  { month: 'Nov', orders: 22 },
  { month: 'Dec', orders: 28 },
  { month: 'Jan', orders: 25 },
  { month: 'Feb', orders: 30 },
  { month: 'Mar', orders: 19 },
];

export const topProducts = [
  { name: '27" 4K Monitor', sales: 42 },
  { name: 'Wireless Headphones', sales: 38 },
  { name: 'Coffee Beans', sales: 35 },
  { name: 'USB-C Cable', sales: 31 },
  { name: 'Cotton T-Shirt Pack', sales: 28 },
];

// ── Role permissions ──
export const rolePermissions = {
  Admin: ['Dashboard', 'Products', 'Inventory', 'Sales', 'Purchases', 'Customers', 'Suppliers', 'HR', 'Accounting', 'Reports', 'Settings'],
  Manager: ['Dashboard', 'Products', 'Inventory', 'Sales', 'Purchases', 'Customers', 'Suppliers', 'Reports'],
  Employee: ['Dashboard', 'Products', 'Sales', 'Customers'],
};
