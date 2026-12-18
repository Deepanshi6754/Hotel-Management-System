import { Laptop, Trash2, LogOut } from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { formatDate } from '../../utils/formatDate';

export default function SessionList({ sessions = [], onRevoke, onRequestLogoutAll }) {
  return (
    <div className="rounded-2xl border border-[#E9E7E2] bg-white p-6 shadow-xs">
      <div className="flex flex-col gap-3 border-b border-[#E9E7E2] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#171A1F]">Active Sessions</h3>
          <p className="text-xs text-[#777777]">Manage devices currently signed into your account.</p>
        </div>
        <Button variant="danger" size="sm" onClick={onRequestLogoutAll}>
          <LogOut className="h-4 w-4" />
          Logout All Devices
        </Button>
      </div>

      <div className="mt-4 divide-y divide-[#E9E7E2]">
        {sessions.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#777777]">No active sessions found.</p>
        ) : (
          sessions.map((session) => (
            <div key={session.id} className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-[#F8F6F1] p-2 text-[#171A1F]">
                  <Laptop className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[#252525]">{session.userAgent}</p>
                    {session.isCurrent && <Badge variant="success">Current Session</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs text-[#777777]">
                    IP: {session.ipAddress || 'Local'} • Last active: {formatDate(session.lastUsedAt)}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onRevoke?.(session.id)}
                className="self-start sm:self-center"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Revoke
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
