import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Lock, Mail, Eye, EyeOff, Shield, UserCog, User, ArrowRight } from 'lucide-react';

const accounts = [
  { email: 'admin@erp.com', pass: 'admin123', role: 'Admin', icon: Shield, desc: 'Full system access', color: 'text-destructive' },
  { email: 'manager@erp.com', pass: 'manager123', role: 'Manager', icon: UserCog, desc: 'Operations & reports', color: 'text-warning' },
  { email: 'employee@erp.com', pass: 'emp123', role: 'Employee', icon: User, desc: 'Products & sales', color: 'text-info' },
];

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    setTimeout(() => {
      const success = login(email, password);
      if (success) { toast.success('Welcome back!'); navigate('/'); }
      else { toast.error('Invalid credentials'); }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[420px] sidebar-gradient flex-col justify-between p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-14">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center" style={{ boxShadow: '0 4px 12px hsl(239 84% 67% / 0.3)' }}>
              <span className="text-primary-foreground font-bold text-base">V</span>
            </div>
            <span className="text-lg font-bold text-white/90 tracking-tight">Vista ERP</span>
          </div>
          <h2 className="text-2xl font-extrabold leading-tight mb-3 text-white/95 tracking-tight">
            Enterprise Resource<br />Planning System
          </h2>
          <p className="text-sm text-white/50 leading-relaxed max-w-xs">
            Manage your entire business from one powerful dashboard. Products, sales, HR, accounting — all in one place.
          </p>
        </div>
        <div className="relative z-10 space-y-3">
          {['Real-time inventory tracking', 'Multi-department analytics', 'Role-based access control'].map(feature => (
            <div key={feature} className="flex items-center gap-2.5 text-white/55 text-xs">
              <div className="w-4 h-4 rounded-full bg-white/8 flex items-center justify-center">
                <span className="text-[8px]">✓</span>
              </div>
              {feature}
            </div>
          ))}
        </div>
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full border border-white/5" />
        <div className="absolute -bottom-16 -right-16 w-60 h-60 rounded-full border border-white/5" />
        <div className="absolute top-20 -right-20 w-40 h-40 rounded-full bg-primary/15 blur-[80px]" />
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-page-enter">
          <div className="mb-7 lg:text-left text-center">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mx-auto lg:mx-0 mb-3" style={{ boxShadow: '0 4px 12px hsl(239 84% 67% / 0.2)' }}>
              <span className="text-primary-foreground font-bold text-lg">V</span>
            </div>
            <h1 className="text-xl font-extrabold text-foreground tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground mt-0.5 text-[13px]">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold text-foreground mb-1.5">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field pl-9" placeholder="admin@erp.com" />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-foreground mb-1.5">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="input-field pl-9 pr-9" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[12px] text-muted-foreground cursor-pointer">
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="w-3.5 h-3.5 rounded border-border accent-primary" />
                Remember me
              </label>
              <button type="button" className="text-[12px] text-primary font-medium hover:underline">Forgot password?</button>
            </div>

            <button type="submit" disabled={loading} className="w-full py-2.5 btn-primary flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <>Sign In <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative mb-3">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center"><span className="bg-background px-3 text-[10px] text-muted-foreground font-semibold tracking-wider">DEMO ACCOUNTS</span></div>
            </div>
            <div className="grid gap-1.5">
              {accounts.map(acc => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => { setEmail(acc.email); setPassword(acc.pass); }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-card border border-border hover:border-primary/20 hover:bg-muted/30 transition-all text-left group"
                >
                  <div className={`w-7 h-7 rounded-lg bg-muted flex items-center justify-center ${acc.color} group-hover:bg-primary group-hover:text-primary-foreground transition-colors`}>
                    <acc.icon size={13} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-foreground">{acc.email}</p>
                    <p className="text-[10px] text-muted-foreground">{acc.desc}</p>
                  </div>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider bg-muted px-1.5 py-0.5 rounded">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
