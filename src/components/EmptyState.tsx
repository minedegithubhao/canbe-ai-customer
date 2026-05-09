import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <section className="empty-state">
      <div className="empty-icon">{icon ?? <Inbox size={24} aria-hidden="true" />}</div>
      <div>
        <h2 className="empty-title">{title}</h2>
        {description ? <p className="empty-copy">{description}</p> : null}
      </div>
      {action}
    </section>
  );
}
