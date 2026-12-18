import { Mail, Phone, Shield, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { ROLE_LABELS } from '../../constants/roles';
import { formatDate } from '../../utils/formatDate';
import Badge from '../common/Badge';

export default function ProfileCard({ user }) {
  if (!user) return null;

  return (
    <div className="rounded-2xl border border-[#E9E7E2] bg-white p-6 shadow-xs">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#171A1F] text-xl font-bold text-white">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
          ) : (
            user.name?.charAt(0)?.toUpperCase() || 'U'
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-[#171A1F]">{user.name}</h2>
            <Badge variant="primary">{ROLE_LABELS[user.role] || user.role}</Badge>
            {user.isEmailVerified ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" /> Verified
              </Badge>
            ) : (
              <Badge variant="warning">
                <AlertCircle className="h-3 w-3" /> Email Unverified
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs text-[#777777]">Account ID: {user._id}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 border-t border-[#E9E7E2] pt-5 sm:grid-cols-2">
        <div className="flex items-center gap-2.5 text-sm text-[#252525]">
          <Mail className="h-4 w-4 text-[#777777]" />
          <span>{user.email}</span>
        </div>
        <div className="flex items-center gap-2.5 text-sm text-[#252525]">
          <Phone className="h-4 w-4 text-[#777777]" />
          <span>{user.phone || 'Not provided'}</span>
        </div>
        <div className="flex items-center gap-2.5 text-sm text-[#252525]">
          <Shield className="h-4 w-4 text-[#777777]" />
          <span>{user.permissions?.length || 0} active permissions</span>
        </div>
        <div className="flex items-center gap-2.5 text-sm text-[#252525]">
          <Calendar className="h-4 w-4 text-[#777777]" />
          <span>Last login: {formatDate(user.lastLogin)}</span>
        </div>
      </div>
    </div>
  );
}
