import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Button from '../components/common/Button';
import { ROUTES } from '../constants/routes';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#E87536]">403 Forbidden</p>
      <h1 className="mt-1 text-3xl font-bold text-[#171A1F]">Access Restricted</h1>
      <p className="mt-2 max-w-md text-sm text-[#777777]">
        Your current role does not have permission to view this page or perform this action.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to={ROUTES.DASHBOARD}>
          <Button className="bg-[#171A1F] text-white">Return to Dashboard</Button>
        </Link>
        <Link to={ROUTES.PROFILE}>
          <Button variant="outline">View My Permissions</Button>
        </Link>
      </div>
    </div>
  );
}
