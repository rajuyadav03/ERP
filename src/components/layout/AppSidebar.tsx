import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useERP } from '@/context/ERPContext';
import { rolePermissions } from '@/data/mockData';
import {
  LayoutDashboard, Package, Warehouse, ShoppingCart, ShoppingBag,
  Users, Truck, UserCog, DollarSign, BarChart3, Settings,
  ChevronLeft, ChevronRight, LogOut, X,
} from 'lucide-react';

const navSections = [
  { label: 'MAIN', items: [{ name: 'Dashboard', path: '/', icon: LayoutDashboard }] },
  { label: 'OPERATIONS', items: [
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Inventory', path: '/inventory', icon: Warehouse },
    { name: 'Sales', path: '/sales', icon: ShoppingCart },
    { name: 'Purchases', path: '/purchases', icon: ShoppingBag },
  ]},
  { label: 'STAKEHOLDERS', items: [
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Suppliers', path: '/suppliers', icon: Truck },
  ]},
  { label: 'PEOPLE', items: [{ name: 'HR', path: '/hr', icon: UserCog }] },
  { label: 'FINANCE', items: [
    { name: 'Accounting', path: '/accounting', icon: DollarSign },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
  ]},
  { label: 'SYSTEM', items: [{ name: 'Settings', path: '/settings', icon: Settings }] },
];

interface AppSidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

const AppSidebar: React.FC<AppSidebarProps> = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();
  const { state } = useERP();
  const location = useLocation();
  const role = user?.role || 'Employee';
  const allowed = rolePermissions[role];
  const lowStockCount = state.products.filter(p => p.stock <= p.minStockLevel && p.stock > 0).length;

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-40 lg:hidden animate-overlay-in" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full z-50 sidebar-gradient flex flex-col transition-all duration-300 ease-in-out
        ${collapsed ? 'w-[68px]' : 'w-60'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static
      `}>
        {/* Header */}
        <div className={`flex items-center h-14 px-3 border-b border-sidebar-border ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm" style={{ boxShadow: '0 2px 8px hsl(239 84% 67% / 0.3)' }}>
                <span className="text-primary-foreground font-bold text-sm">V</span>
              </div>
              <span className="text-sidebar-active-fg font-bold text-base tracking-tight">Vista ERP</span>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center" style={{ boxShadow: '0 2px 8px hsl(239 84% 67% / 0.3)' }}>
              <span className="text-primary-foreground font-bold text-sm">V</span>
            </div>
          )}
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-sidebar-fg hover:text-sidebar-active-fg p-1">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {navSections.map((section) => {
            const filteredItems = section.items.filter(item => allowed.includes(item.name));
            if (filteredItems.length === 0) return null;

            return (
              <div key={section.label} className="mb-3">
                {!collapsed && (
                  <p className="px-3 mb-1.5 text-[10px] font-bold tracking-widest text-sidebar-heading uppercase">
                    {section.label}
                  </p>
                )}
                {filteredItems.map((item) => {
                  const isActive = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
                  const showBadge = item.name === 'Inventory' && lowStockCount > 0;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`
                        flex items-center gap-2.5 px-3 py-2 rounded-lg mb-0.5 text-[13px] font-medium transition-all duration-200
                        ${isActive
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-active-fg'}
                        ${collapsed ? 'justify-center' : ''}
                      `}
                      style={isActive ? { boxShadow: '0 2px 8px hsl(239 84% 67% / 0.25)' } : undefined}
                    >
                      <item.icon size={18} className="shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
                      {!collapsed && <span className="truncate">{item.name}</span>}
                      {!collapsed && showBadge && (
                        <span className="ml-auto bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full w-4.5 h-4.5 min-w-[18px] flex items-center justify-center pulse-glow">
                          {lowStockCount}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center h-9 mx-2 mb-1.5 rounded-lg text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-active-fg transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* User profile */}
        <div className={`border-t border-sidebar-border p-2.5 ${collapsed ? 'flex flex-col items-center gap-2' : ''}`}>
          <div className={`flex items-center ${collapsed ? 'flex-col gap-1' : 'gap-2.5'}`}>
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[11px] font-bold shrink-0">
              {user?.name.split(' ').map(n => n[0]).join('')}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-sidebar-active-fg truncate">{user?.name}</p>
                <p className="text-[10px] text-sidebar-fg truncate">{user?.role}</p>
              </div>
            )}
            <button onClick={logout} className="text-sidebar-fg hover:text-destructive transition-colors shrink-0 p-1" title="Logout">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AppSidebar;
