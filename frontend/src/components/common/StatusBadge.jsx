import Badge from './Badge';

const STATUS_MAP = {
  available: { label: 'Available', variant: 'success' },
  occupied: { label: 'Occupied', variant: 'primary' },
  dirty: { label: 'Needs Cleaning', variant: 'warning' },
  cleaning: { label: 'Cleaning', variant: 'info' },
  maintenance: { label: 'Maintenance', variant: 'danger' },
  reserved: { label: 'Reserved', variant: 'gold' },
  out_of_order: { label: 'Out of Order', variant: 'danger' },

  confirmed: { label: 'Confirmed', variant: 'gold' },
  pending: { label: 'Pending', variant: 'warning' },
  checked_in: { label: 'Checked In', variant: 'success' },
  checked_out: { label: 'Checked Out', variant: 'default' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
  no_show: { label: 'No Show', variant: 'danger' },

  in_progress: { label: 'In Progress', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  inspected: { label: 'Inspected', variant: 'success' },
  open: { label: 'Open', variant: 'warning' },
  resolved: { label: 'Resolved', variant: 'success' },
  closed: { label: 'Closed', variant: 'default' },

  paid: { label: 'Paid', variant: 'success' },
  unpaid: { label: 'Unpaid', variant: 'danger' },
  issued: { label: 'Issued', variant: 'info' },
  partial: { label: 'Partial', variant: 'warning' },
  partially_paid: { label: 'Partially Paid', variant: 'warning' },
  overdue: { label: 'Overdue', variant: 'danger' },
  refunded: { label: 'Refunded', variant: 'default' },
  succeeded: { label: 'Succeeded', variant: 'success' },
  failed: { label: 'Failed', variant: 'danger' },

  active: { label: 'Active', variant: 'success' },
  inactive: { label: 'Inactive', variant: 'default' },
  suspended: { label: 'Suspended', variant: 'danger' },
  vip: { label: 'VIP', variant: 'gold' },

  low: { label: 'Low', variant: 'default' },
  medium: { label: 'Medium', variant: 'warning' },
  high: { label: 'High', variant: 'danger' },
  urgent: { label: 'Urgent', variant: 'danger' },
};

export default function StatusBadge({ status, className = '' }) {
  const key = String(status || '').toLowerCase();
  const cfg = STATUS_MAP[key] || {
    label: status ? String(status).replace(/_/g, ' ') : 'Unknown',
    variant: 'default',
  };
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}
