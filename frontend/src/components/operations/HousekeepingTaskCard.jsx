import { CheckCircle2, Play, Sparkles, User } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';

const PRIORITY_BADGE = {
  low: 'neutral',
  medium: 'info',
  high: 'warning',
  urgent: 'danger',
};

const STATUS_BADGE = {
  pending: 'warning',
  assigned: 'info',
  in_progress: 'primary',
  completed: 'success',
  inspected: 'success',
};

export default function HousekeepingTaskCard({ task, onTransition, updating = false }) {
  const roomNumber = task.roomId?.roomNumber || 'Room';
  const floor = task.roomId?.floor;
  const assigneeName = task.assignedTo?.name;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-4 shadow-xs transition hover:border-[#0F1E36]/30">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-[#0F1E36]">Room {roomNumber}</span>
              {floor && <span className="text-xs text-[#64748B]">Floor {floor}</span>}
            </div>
            <p className="mt-0.5 text-xs capitalize text-[#64748B]">
              {String(task.taskType || 'daily_cleaning').replace(/_/g, ' ')}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant={STATUS_BADGE[task.status] || 'neutral'}>
              {String(task.status || '').replace(/_/g, ' ')}
            </Badge>
            <Badge variant={PRIORITY_BADGE[task.priority] || 'neutral'}>
              {task.priority}
            </Badge>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-[#64748B]">
          <User className="h-3.5 w-3.5 text-[#0F1E36]" />
          <span>{assigneeName ? `Assigned to ${assigneeName}` : 'Unassigned'}</span>
        </div>

        {task.notes && (
          <p className="mt-2 rounded-lg bg-[#F8F6F1] px-2.5 py-1.5 text-xs text-[#1E293B]">
            {task.notes}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F1EFEA] pt-3">
        {(task.status === 'pending' || task.status === 'assigned') && (
          <Button
            size="sm"
            variant="outline"
            disabled={updating}
            onClick={() => onTransition?.(task._id, 'in_progress')}
          >
            <Play className="h-3.5 w-3.5" />
            Start Cleaning
          </Button>
        )}
        {task.status === 'in_progress' && (
          <Button
            size="sm"
            variant="success"
            disabled={updating}
            onClick={() => onTransition?.(task._id, 'completed')}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark Clean
          </Button>
        )}
        {task.status === 'completed' && (
          <Button
            size="sm"
            className="bg-[#0F1E36] text-white hover:bg-[#193056]"
            disabled={updating}
            onClick={() => onTransition?.(task._id, 'inspected')}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Mark Inspected
          </Button>
        )}
      </div>
    </div>
  );
}
