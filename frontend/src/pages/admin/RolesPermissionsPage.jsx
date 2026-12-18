import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, ShieldCheck, UserCog, Users } from 'lucide-react';
import { roleService } from '../../services/operationsService';
import { userService } from '../../services/userService';
import PageHeader from '../../components/layout/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { ROUTES } from '../../constants/routes';

export default function RolesPermissionsPage() {
  const { current: hotel } = useSelector((state) => state.hotel);
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState('');

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      setLoading(true);
      try {
        const [rolesRes, usersRes] = await Promise.all([
          roleService.list(),
          userService.listUsers({ limit: 200 }),
        ]);
        if (!active) return;
        const loadedRoles = rolesRes.data?.data || [];
        setRoles(loadedRoles);
        setUsers(usersRes.data?.data || []);
        if (loadedRoles.length && !selectedSlug) {
          setSelectedSlug(loadedRoles[0].slug);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load RBAC configuration');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAll();
    return () => {
      active = false;
    };
  }, [hotel?._id]);

  const allPermissions = useMemo(() => {
    const set = new Set();
    roles.forEach((r) => (r.permissions || []).forEach((p) => set.add(p)));
    return Array.from(set).sort();
  }, [roles]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.slug === selectedSlug) || roles[0] || null,
    [roles, selectedSlug]
  );

  const staffByRole = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      if (!map[u.role]) map[u.role] = [];
      map[u.role].push(u);
    });
    return map;
  }, [users]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions Governance"
        subtitle="Inspect seeded RBAC system roles, granular permission assignments, and active staff mappings"
        actions={
          <Link to={ROUTES.ADMIN_STAFF}>
            <Button className="bg-[#0F1E36] text-white hover:bg-[#193056]">
              <UserCog className="h-4 w-4" />
              Assign Staff Roles
            </Button>
          </Link>
        }
      />

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="System RBAC Roles"
              value={roles.length}
              subtitle="Server-enforced access tiers"
              icon={ShieldCheck}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
            <StatCard
              label="Granular Permissions"
              value={allPermissions.length}
              subtitle="Across hotel, ops, finance & audit"
              icon={KeyRound}
              tone="bg-[#C89B3C]/15 text-[#8a681f]"
            />
            <StatCard
              label="Property Accounts"
              value={users.length}
              subtitle="Active & disabled hotel staff"
              icon={Users}
              tone="bg-emerald-50 text-emerald-700"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Role Directory Selector */}
            <Card className="border-[#E5E2DA]">
              <CardHeader>
                <CardTitle>System Roles</CardTitle>
                <CardDescription>Select a role to inspect permissions & assigned team</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {roles.map((r) => {
                  const assignedCount = (staffByRole[r.slug] || []).length;
                  const active = selectedRole?.slug === r.slug;
                  return (
                    <button
                      key={r._id || r.slug}
                      type="button"
                      onClick={() => setSelectedSlug(r.slug)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-[#C89B3C] bg-[#0F1E36] text-white'
                          : 'border-[#E5E2DA] bg-white text-[#0F1E36] hover:border-[#C89B3C]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{r.name}</span>
                        <Badge variant={active ? 'gold' : 'neutral'}>{assignedCount} staff</Badge>
                      </div>
                      <p className={`mt-1 text-xs ${active ? 'text-slate-300' : 'text-[#64748B]'}`}>
                        {r.permissions?.length || 0} permissions • <span className="font-mono">{r.slug}</span>
                      </p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Selected Role Details + Permission Matrix + Assigned Staff */}
            {selectedRole && (
              <div className="space-y-6 lg:col-span-2">
                <Card className="border-[#E5E2DA]">
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <ShieldCheck className="h-5 w-5 text-[#C89B3C]" />
                          {selectedRole.name}
                        </CardTitle>
                        <CardDescription>{selectedRole.description}</CardDescription>
                      </div>
                      <Badge variant="primary">{selectedRole.permissions?.length || 0} Permissions</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Authorized Permissions
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(selectedRole.permissions || []).map((perm) => (
                          <span
                            key={perm}
                            className="rounded-md border border-[#E5E2DA] bg-[#F8F6F1] px-2.5 py-1 font-mono text-xs font-medium text-[#0F1E36]"
                          >
                            {perm}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#E5E2DA] pt-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Staff Assigned to This Role ({(staffByRole[selectedRole.slug] || []).length})
                      </p>
                      {(staffByRole[selectedRole.slug] || []).length === 0 ? (
                        <p className="text-xs text-[#64748B]">No hotel accounts currently assigned to this role.</p>
                      ) : (
                        <div className="grid gap-2 sm:grid-cols-2">
                          {(staffByRole[selectedRole.slug] || []).map((member) => (
                            <div
                              key={member._id}
                              className="flex items-center justify-between rounded-xl border border-[#E5E2DA] bg-[#F8F6F1]/60 px-3 py-2 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-[#0F1E36]">{member.name}</p>
                                <p className="text-[#64748B]">{member.email}</p>
                              </div>
                              <Badge variant={member.isActive ? 'success' : 'danger'}>
                                {member.isActive ? 'Active' : 'Disabled'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
