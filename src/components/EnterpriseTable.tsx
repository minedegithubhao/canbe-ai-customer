import type { ReactNode } from 'react';

interface EnterpriseTableProps {
  children: ReactNode;
  minWidth?: number;
  ariaLabel?: string;
}

export function EnterpriseTable({ children, minWidth = 680, ariaLabel }: EnterpriseTableProps) {
  return (
    <div className="table-wrap enterprise-table-wrap">
      <table className="data-table enterprise-table" style={{ minWidth }} aria-label={ariaLabel}>
        {children}
      </table>
    </div>
  );
}
