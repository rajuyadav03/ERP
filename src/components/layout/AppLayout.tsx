import React, { useState } from 'react';
import AppSidebar from './AppSidebar';
import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/products': 'Products',
  '/inventory': 'Inventory',
  '/sales': 'Sales Orders',
  '/purchases': 'Purchase Orders',
  '/customers': 'Customers',
  '/suppliers': 'Suppliers',
  '/hr': 'Human Resources',
  '/accounting': 'Accounting',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] || '';

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <AppSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setMobileOpen(true)} title={title} />
        {children}
      </div>
    </div>
  );
};

export default AppLayout;
