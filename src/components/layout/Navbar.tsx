import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useERP } from '@/context/ERPContext';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Search, X, LogOut, ChevronDown, Package, Users, ShoppingCart, UserCog } from 'lucide-react';

interface NavbarProps {
  onMenuClick: () => void;
  title?: string;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick, title }) => {
  const { user, logout } = useAuth();
  const { state } = useERP();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const searchResults = searchQuery.length >= 2 ? [
    ...state.products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map(p => ({ type: 'Product', name: p.name, icon: Package, path: '/products', sub: p.sku })),
    ...state.customers.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map(c => ({ type: 'Customer', name: c.name, icon: Users, path: '/customers', sub: c.company || c.email })),
    ...state.employees.filter(e => e.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(e => ({ type: 'Employee', name: e.name, icon: UserCog, path: '/hr', sub: e.department })),
    ...state.salesOrders.filter(o => o.id.toLowerCase().includes(searchQuery.toLowerCase()) || o.customerName.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2).map(o => ({ type: 'Order', name: o.id, icon: ShoppingCart, path: '/sales', sub: o.customerName })),
  ] : [];

  const lowStockProducts = state.products.filter(p => p.stock <= p.minStockLevel && p.stock > 0);
  const outOfStockProducts = state.products.filter(p => p.stock === 0);
  const pendingOrders = state.salesOrders.filter(o => o.status === 'Pending');

  const notifications = [
    ...outOfStockProducts.map(p => ({ type: 'danger' as const, msg: `${p.name} is out of stock`, time: 'Now' })),
    ...lowStockProducts.map(p => ({ type: 'warning' as const, msg: `${p.name}: only ${p.stock} left`, time: 'Now' })),
    ...pendingOrders.slice(0, 3).map(o => ({ type: 'info' as const, msg: `Order ${o.id} pending`, time: o.date })),
  ];

  const notifCount = notifications.length;

  return (
    <header className="h-14 glass-nav flex items-center justify-between px-4 lg:px-6 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-lg hover:bg-muted">
          <Menu size={18} />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Global Search */}
        <div ref={searchRef} className="relative">
          <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors md:hidden">
            <Search size={16} />
          </button>
          <div className={`${searchOpen ? 'absolute right-0 top-12 w-72' : 'hidden md:flex'} items-center gap-2 bg-muted/70 rounded-lg px-3 py-1.5 border border-transparent focus-within:border-primary/25 focus-within:bg-card transition-all duration-200`}>
            <Search size={14} className="text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent text-[13px] border-none outline-none w-40 placeholder:text-muted-foreground/50"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-muted-foreground hover:text-foreground"><X size={12} /></button>
            )}
          </div>
          {searchResults.length > 0 && (
            <div className="absolute right-0 top-12 w-72 bg-card rounded-xl border border-border z-50 py-1.5 max-h-72 overflow-y-auto animate-scale-in" style={{ boxShadow: '0 12px 28px -8px hsl(0 0% 0% / 0.12)' }}>
              {searchResults.map((r, i) => (
                <button key={i} onClick={() => { navigate(r.path); setSearchQuery(''); setSearchOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-muted transition-colors text-left">
                  <r.icon size={14} className="text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-foreground truncate">{r.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{r.type} · {r.sub}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <Bell size={16} />
            {notifCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full flex items-center justify-center pulse-glow">
                {notifCount > 9 ? '9+' : notifCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-12 w-72 bg-card rounded-xl border border-border z-50 max-h-80 overflow-hidden animate-scale-in" style={{ boxShadow: '0 12px 28px -8px hsl(0 0% 0% / 0.12)' }}>
              <div className="px-3.5 py-2.5 border-b border-border">
                <h3 className="text-[13px] font-bold text-foreground">Notifications</h3>
                <p className="text-[10px] text-muted-foreground">{notifCount} alert{notifCount !== 1 ? 's' : ''}</p>
              </div>
              <div className="overflow-y-auto max-h-64">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-xs text-muted-foreground text-center">All clear! 🎉</p>
                ) : (
                  notifications.slice(0, 10).map((n, i) => (
                    <div key={i} className="px-3.5 py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/40 transition-colors">
                      <div className="flex items-start gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${n.type === 'danger' ? 'bg-destructive' : n.type === 'warning' ? 'bg-warning' : 'bg-info'}`} />
                        <div>
                          <p className="text-[11px] text-foreground leading-relaxed">{n.msg}</p>
                          <p className="text-[9px] text-muted-foreground mt-0.5">{n.time}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div ref={profileRef} className="relative">
          <button onClick={() => setProfileOpen(!profileOpen)} className="hidden sm:flex items-center gap-2 pl-2.5 pr-1.5 py-1 rounded-xl hover:bg-muted transition-colors">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold">
              {user?.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="text-left hidden lg:block">
              <p className="text-[12px] font-semibold text-foreground leading-tight">{user?.name}</p>
              <p className="text-[9px] text-muted-foreground">{user?.role}</p>
            </div>
            <ChevronDown size={12} className="text-muted-foreground" />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-12 w-48 bg-card rounded-xl border border-border z-50 py-1 animate-scale-in" style={{ boxShadow: '0 12px 28px -8px hsl(0 0% 0% / 0.12)' }}>
              <div className="px-3.5 py-2.5 border-b border-border">
                <p className="text-[12px] font-bold text-foreground">{user?.name}</p>
                <p className="text-[10px] text-muted-foreground">{user?.email}</p>
              </div>
              <button onClick={() => { logout(); setProfileOpen(false); }} className="w-full flex items-center gap-2 px-3.5 py-2 text-[12px] text-destructive hover:bg-muted transition-colors">
                <LogOut size={13} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
