import React from 'react';

interface PageWrapperProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const PageWrapper: React.FC<PageWrapperProps> = ({ children, title, subtitle, actions }) => {
  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 lg:p-6 xl:p-8 max-w-[1600px] mx-auto animate-page-enter">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl font-extrabold text-foreground tracking-tight">{title}</h1>
            {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
        </div>
        {children}
      </div>
    </div>
  );
};

export default PageWrapper;
