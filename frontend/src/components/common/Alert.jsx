import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

const styles = {
  info: {
    box: 'border-blue-200 bg-blue-50 text-blue-900',
    icon: Info,
  },
  success: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
  },
  warning: {
    box: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: TriangleAlert,
  },
  danger: {
    box: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
  },
};

export default function Alert({ variant = 'info', title, children, onClose, className = '' }) {
  const cfg = styles[variant] || styles.info;
  const Icon = cfg.icon;

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${cfg.box} ${className}`} role="alert">
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="mt-0.5 text-xs opacity-90">{children}</div>}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} className="rounded p-0.5 opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
