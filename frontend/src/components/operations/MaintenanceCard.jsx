import { CheckCircle2, User, Wrench } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';

const PRIORITY_BADGE = {
  low: 'neutral',
  medium: 'info',
  high: 'warning',
  critical: 'danger',
};

const STATUS_BADGE = {
  reported: 'warning',
  assigned: 'info',
  in_progress: 'primary',
  resolved: 'success',
  closed: 'neutral',
};

export default function MaintenanceCard({ ticket, onTransition, updating = false }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-4 shadow-xs transition hover:border-[#0F1E36]/30">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#C89B3C]" />
              <span className="font-bold text-[#0F1E36]">
                Room {ticket.roomId?.roomNumber || '—'}
              </span>
              <span className="rounded bg-[#F8F6F1] px-2 py-0.5 text-[11px] font-medium uppercase text-[#64748B]">
                {ticket.issue}
              </span>
            </div>
            {ticket.title && (
              <p className="mt-1 text-sm font-semibold text-[#1E293B]">{ticket.title}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant={STATUS_BADGE[ticket.status] || 'neutral'}>
              {String(ticket.status || '').replace(/_/g, ' ')}
            </Badge>
            <Badge variant={PRIORITY_BADGE[ticket.priority] || 'neutral'}>
              {ticket.priority}
            </Badge>
          </div>
        </div>

        <p className="mt-2.5 text-sm text-[#64748B]">{ticket.description}</p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-[#64748B]">
          <User className="h-3.5 w-3.5 text-[#0F1E36]" />
          <span>{ticket.assignedStaff?.name ? `Technician: ${ticket.assignedStaff.name}` : 'Unassigned'}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F1EFEA] pt-3">
        {(ticket.status === 'reported' || ticket.status === 'assigned') && (
          <Button
            size="sm"
            variant="outline"
            disabled={updating}
            onClick={() => onTransition?.(ticket._id, 'in_progress')}
          >
            Start Repair
          </Button>
        )}
        {ticket.status === 'in_progress' && (
          <Button
            size="sm"
            variant="success"
            disabled={updating}
            onClick={() => onTransition?.(ticket._id, 'resolved')}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Resolve Ticket
          </Button>
        )}
        {ticket.status === 'resolved' && (
          <Button
            size="sm"
            variant="secondary"
            disabled={updating}
            onClick={() => onTransition?.(ticket._id, 'closed')}
          >
            Close Ticket
          </Button>
        )}
      </div>
    </div>
  );
}
