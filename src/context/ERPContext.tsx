import React, { createContext, useContext, useReducer, useEffect } from 'react';
import {
  mockProducts, mockCustomers, mockSuppliers, mockSalesOrders,
  mockPurchaseOrders, mockEmployees, mockTransactions, mockStockMovements,
  type Product, type Customer, type Supplier, type SalesOrder,
  type PurchaseOrder, type Employee, type Transaction, type StockMovement
} from '@/data/mockData';

interface ERPState {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  salesOrders: SalesOrder[];
  purchaseOrders: PurchaseOrder[];
  employees: Employee[];
  transactions: Transaction[];
  stockMovements: StockMovement[];
  companySettings: {
    name: string;
    address: string;
    currency: string;
    taxRate: number;
    dateFormat: string;
    timezone: string;
  };
}

type ERPAction =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'SET_CUSTOMERS'; payload: Customer[] }
  | { type: 'ADD_CUSTOMER'; payload: Customer }
  | { type: 'UPDATE_CUSTOMER'; payload: Customer }
  | { type: 'DELETE_CUSTOMER'; payload: string }
  | { type: 'SET_SUPPLIERS'; payload: Supplier[] }
  | { type: 'ADD_SUPPLIER'; payload: Supplier }
  | { type: 'UPDATE_SUPPLIER'; payload: Supplier }
  | { type: 'DELETE_SUPPLIER'; payload: string }
  | { type: 'SET_SALES_ORDERS'; payload: SalesOrder[] }
  | { type: 'ADD_SALES_ORDER'; payload: SalesOrder }
  | { type: 'UPDATE_SALES_ORDER'; payload: SalesOrder }
  | { type: 'SET_PURCHASE_ORDERS'; payload: PurchaseOrder[] }
  | { type: 'ADD_PURCHASE_ORDER'; payload: PurchaseOrder }
  | { type: 'UPDATE_PURCHASE_ORDER'; payload: PurchaseOrder }
  | { type: 'SET_EMPLOYEES'; payload: Employee[] }
  | { type: 'ADD_EMPLOYEE'; payload: Employee }
  | { type: 'UPDATE_EMPLOYEE'; payload: Employee }
  | { type: 'DELETE_EMPLOYEE'; payload: string }
  | { type: 'SET_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'ADD_STOCK_MOVEMENT'; payload: StockMovement }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<ERPState['companySettings']> };

const initialState: ERPState = {
  products: mockProducts,
  customers: mockCustomers,
  suppliers: mockSuppliers,
  salesOrders: mockSalesOrders,
  purchaseOrders: mockPurchaseOrders,
  employees: mockEmployees,
  transactions: mockTransactions,
  stockMovements: mockStockMovements,
  companySettings: {
    name: 'Acme Corporation',
    address: '123 Business Ave, New York, NY 10001',
    currency: 'USD',
    taxRate: 10,
    dateFormat: 'MMM DD, YYYY',
    timezone: 'America/New_York',
  },
};

function erpReducer(state: ERPState, action: ERPAction): ERPState {
  switch (action.type) {
    case 'SET_PRODUCTS': return { ...state, products: action.payload };
    case 'ADD_PRODUCT': return { ...state, products: [...state.products, action.payload] };
    case 'UPDATE_PRODUCT': return { ...state, products: state.products.map(p => p.id === action.payload.id ? action.payload : p) };
    case 'DELETE_PRODUCT': return { ...state, products: state.products.filter(p => p.id !== action.payload) };
    case 'SET_CUSTOMERS': return { ...state, customers: action.payload };
    case 'ADD_CUSTOMER': return { ...state, customers: [...state.customers, action.payload] };
    case 'UPDATE_CUSTOMER': return { ...state, customers: state.customers.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'DELETE_CUSTOMER': return { ...state, customers: state.customers.filter(c => c.id !== action.payload) };
    case 'SET_SUPPLIERS': return { ...state, suppliers: action.payload };
    case 'ADD_SUPPLIER': return { ...state, suppliers: [...state.suppliers, action.payload] };
    case 'UPDATE_SUPPLIER': return { ...state, suppliers: state.suppliers.map(s => s.id === action.payload.id ? action.payload : s) };
    case 'DELETE_SUPPLIER': return { ...state, suppliers: state.suppliers.filter(s => s.id !== action.payload) };
    case 'SET_SALES_ORDERS': return { ...state, salesOrders: action.payload };
    case 'ADD_SALES_ORDER': return { ...state, salesOrders: [...state.salesOrders, action.payload] };
    case 'UPDATE_SALES_ORDER': return { ...state, salesOrders: state.salesOrders.map(o => o.id === action.payload.id ? action.payload : o) };
    case 'SET_PURCHASE_ORDERS': return { ...state, purchaseOrders: action.payload };
    case 'ADD_PURCHASE_ORDER': return { ...state, purchaseOrders: [...state.purchaseOrders, action.payload] };
    case 'UPDATE_PURCHASE_ORDER': return { ...state, purchaseOrders: state.purchaseOrders.map(o => o.id === action.payload.id ? action.payload : o) };
    case 'SET_EMPLOYEES': return { ...state, employees: action.payload };
    case 'ADD_EMPLOYEE': return { ...state, employees: [...state.employees, action.payload] };
    case 'UPDATE_EMPLOYEE': return { ...state, employees: state.employees.map(e => e.id === action.payload.id ? action.payload : e) };
    case 'DELETE_EMPLOYEE': return { ...state, employees: state.employees.filter(e => e.id !== action.payload) };
    case 'SET_TRANSACTIONS': return { ...state, transactions: action.payload };
    case 'ADD_TRANSACTION': return { ...state, transactions: [...state.transactions, action.payload] };
    case 'ADD_STOCK_MOVEMENT': return { ...state, stockMovements: [...state.stockMovements, action.payload] };
    case 'UPDATE_SETTINGS': return { ...state, companySettings: { ...state.companySettings, ...action.payload } };
    default: return state;
  }
}

const ERPContext = createContext<{ state: ERPState; dispatch: React.Dispatch<ERPAction> } | undefined>(undefined);

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(erpReducer, initialState, (init) => {
    const saved = localStorage.getItem('erp_state');
    if (saved) {
      try { return { ...init, ...JSON.parse(saved) }; } catch { return init; }
    }
    return init;
  });

  useEffect(() => {
    localStorage.setItem('erp_state', JSON.stringify(state));
  }, [state]);

  return (
    <ERPContext.Provider value={{ state, dispatch }}>
      {children}
    </ERPContext.Provider>
  );
};

export const useERP = () => {
  const ctx = useContext(ERPContext);
  if (!ctx) throw new Error('useERP must be used within ERPProvider');
  return ctx;
};
