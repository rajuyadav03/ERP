import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down';
  icon: LucideIcon;
  iconColor?: string;
  subtitle?: string;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, change, trend, icon: Icon, iconColor = 'text-primary', subtitle }) => {
  return (
    <div className="card-elevated p-5 group cursor-default">
      <div className="flex items-start justify-between">
        <div className="space-y-1.5 min-w-0">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-extrabold text-foreground tracking-tight">{value}</p>
          {change && (
            <div className={`flex items-center gap-1 text-[11px] font-medium ${trend === 'up' ? 'text-success' : trend === 'down' ? 'text-destructive' : 'text-muted-foreground'}`}>
              {trend === 'up' ? <TrendingUp size={12} /> : trend === 'down' ? <TrendingDown size={12} /> : null}
              {change}
            </div>
          )}
          {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={`p-2.5 rounded-xl bg-muted/80 group-hover:scale-110 transition-transform duration-300 ${iconColor}`}>
          <Icon size={20} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
};

export default KPICard;
