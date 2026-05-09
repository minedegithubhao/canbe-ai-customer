import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const iconMap = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

export function Toast({ toasts, onDismiss }: ToastProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = iconMap[toast.tone];

        return (
          <div className={`toast-item toast-${toast.tone}`} key={toast.id}>
            <Icon size={18} aria-hidden="true" />
            <span>{toast.message}</span>
            <button className="icon-button" type="button" aria-label="关闭提示" onClick={() => onDismiss(toast.id)}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
