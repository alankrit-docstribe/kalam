import { ReactNode } from "react";

interface MainLayoutProps {
  children: ReactNode;
  header?: ReactNode;
  className?: string;
}

export function MainLayout({ children, header, className = "" }: MainLayoutProps) {
  return (
    <div className={`h-screen flex flex-col bg-gray-100 ${className}`}>
      {/* Fixed Header on Mobile, Normal on Desktop */}
      {header && (
        <div className="flex-shrink-0 sticky top-0 z-40 bg-white shadow-sm border-b">
          {header}
        </div>
      )}
      
      {/* Main Content Area - Takes remaining height */}
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}