import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Edit, Eye, KeyRound, Plus, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react';
import { userService } from '../../services/userService';
import { roleService } from '../../services/operationsService';
import { ROLE_LABELS } from '../../constants/roles';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common/Card';

const STAFF_ROLES = [
  { value: 'general_manager', label: 'General Manager' },
  { value: 'front_desk', label: 'Front Desk / Receptionist' },
  { value: 'reservation_manager', label: 'Reservation Manager' },
  { value: 'housekeeping_manager', label: 'Housekeeping Manager' },
  { value: 'housekeeping_staff', label: 'Housekeeping Staff' },
  { value: 'accountant', label: 'Accountant' },
  { value: 'maintenance_staff', label: 'Maintenance Staff' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active Accounts' },
  { value: 'disabled', label: 'Disabled Accounts' },
];

export default function StaffPage() {
  const { user: currentUser } = useSelector((state) => state.auth);
  const { current: hotel } = useSelector((state) => state.hotel);
  const permissions = currentUser?.permissions || [];
  const canCreate = currentUser?.role === 'super_admin' || permissions.includes('users.create');
  const canUpdate = currentUser?.role === 'super_admin' || permissions.includes('users.update');

  const [activeTab, setActiveTab] = useState('team');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailUser, setDetailUser] = useState(null);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'front_desk',
    isActive: true,
  });

  const loadStaff = async () => {
    setLoading(true);
    try {
      const res = await userService.listUsers({ limit: 100 });
      setUsers(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load staff directory');
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    setRolesLoading(true);
    try {
      const res = await roleService.list();
      setRoles(res.data?.data || []);
    } catch {
      setRoles([]);
    } finally {
      setRolesLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
    loadRoles();
  }, [hotel?._id]);

  const openModal = (user = null) => {
    setEditing(user);
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '',
        role: user.role || 'front_desk',
        isActive: user.isActive ?? true,
      });
    } else {
      setForm({ name: '', email: '', phone: '', password: '', role: 'front_desk', isActive: true });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await userService.updateUser(editing._id, {
          name: form.name,
          phone: form.phone,
          role: editing.role === 'hotel_owner' ? undefined : form.role,
          isActive: form.isActive,
        });
        toast.success('Staff member updated');
      } else {
        await userService.createUser({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: form.role,
        });
        toast.success('Staff member added');
      }
      setModalOpen(false);
      loadStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (user) => {
    try {
      await userService.updateUser(user._id, { isActive: !user.isActive });
      toast.success(`Account ${user.isActive ? 'deactivated' : 'activated'}`);
      loadStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    const matchRole = !roleFilter || u.role === roleFilter;
    const matchStatus =
      !statusFilter ||
      (statusFilter === 'active' && u.isActive) ||
      (statusFilter === 'disabled' && !u.isActive);
    return matchSearch && matchRole && matchStatus;
  });

  const columns = [
    {
      key: 'name',
      label: 'Staff Member',
      render: (u) => (
        <div>
          <p className="font-semibold text-[#0F1E36]">{u.name}</p>
          <p className="text-xs text-[#64748B]">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (u) => (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#F8F6F1] px-2.5 py-1 text-xs font-semibold text-[#0F1E36]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#C89B3C]" />
          {ROLE_LABELS[u.role] || u.role}
        </span>
      ),
    },
    { key: 'phone', label: 'Phone', render: (u) => u.phone || '—' },
    {
      key: 'isActive',
      label: 'Status',
      render: (u) => <Badge variant={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Disabled'}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (u) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" title="Inspect permissions & details" onClick={() => setDetailUser(u)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {u.role === 'hotel_owner' || u.role === 'super_admin' ? (
            <span className="self-center text-xs text-[#64748B]">Property Owner</span>
          ) : canUpdate ? (
            <>
              <Button size="sm" variant="outline" onClick={() => openModal(u)}>
                <Edit className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleToggleActive(u)}>
                {u.isActive ? <UserX className="h-3.5 w-3.5 text-red-600" /> : <UserCheck className="h-3.5 w-3.5 text-emerald-600" />}
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & Role Access"
        subtitle="Manage hotel team accounts and inspect RBAC permissions across departments"
        actions={
          canCreate && (
            <Button className="bg-[#0F1E36] text-white hover:bg-[#193056]" onClick={() => openModal(null)}>
              <Plus className="h-4 w-4" />
              Add Staff Member
            </Button>
          )
        }
      />

      <div className="flex flex-wrap gap-2 border-b border-[#E5E2DA] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('team')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'team' ? 'bg-[#0F1E36] text-white' : 'bg-white text-[#64748B] hover:text-[#0F1E36]'
          }`}
        >
          <Users className="h-4 w-4" />
          Team Directory ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('roles')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'roles' ? 'bg-[#0F1E36] text-white' : 'bg-white text-[#64748B] hover:text-[#0F1E36]'
          }`}
        >
          <KeyRound className="h-4 w-4" />
          Role & Permission Matrix ({roles.length})
        </button>
      </div>

      {activeTab === 'team' ? (
        <>
          <FilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search staff by name or email..."
            onReset={() => {
              setSearch('');
              setRoleFilter('');
              setStatusFilter('');
            }}
          >
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              placeholder="All Roles"
              options={STAFF_ROLES}
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder="All Statuses"
              options={STATUS_OPTIONS}
            />
          </FilterBar>

          {loading ? (
            <LoadingSkeleton rows={4} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No team members found"
              description="Invite front desk, housekeeping, reservation, maintenance, or accounting staff."
              action={
                canCreate && (
                  <Button onClick={() => openModal(null)} className="bg-[#0F1E36] text-white">
                    <Plus className="h-4 w-4" />
                    Add First Staff
                  </Button>
                )
              }
            />
          ) : (
            <Table columns={columns} data={filtered} keyField="_id" />
          )}
        </>
      ) : rolesLoading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {roles.map((r) => (
            <Card key={r._id || r.slug} className="border-[#E5E2DA]">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShieldCheck className="h-4 w-4 text-[#C89B3C]" />
                    {r.name}
                  </CardTitle>
                  <Badge variant="primary">{r.permissions?.length || 0} permissions</Badge>
                </div>
                <CardDescription>{r.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {(r.permissions || []).map((perm) => (
                    <span
                      key={perm}
                      className="rounded-md border border-[#E5E2DA] bg-[#F8F6F1] px-2 py-0.5 font-mono text-[11px] text-[#0F1E36]"
                    >
                      {perm}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Update Staff Member' : 'Create Staff Account'} maxWidth="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          {!editing && (
            <>
              <Input
                label="Work Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
              <Input
                label="Initial Password (min 8 chars)"
                type="password"
                minLength={8}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
              />
            </>
          )}
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <Select
            label="Department Role"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            options={STAFF_ROLES}
            placeholder=""
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
              {editing ? 'Save Changes' : 'Create Staff'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title={detailUser ? `Access Profile — ${detailUser.name}` : 'Staff Details'}
        maxWidth="max-w-lg"
      >
        {detailUser && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F8F6F1] p-3 text-xs sm:grid-cols-2">
              <div>
                <p className="text-[#64748B]">Email</p>
                <p className="font-semibold text-[#0F1E36]">{detailUser.email}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Role</p>
                <p className="font-semibold text-[#0F1E36]">{ROLE_LABELS[detailUser.role] || detailUser.role}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Account Status</p>
                <Badge variant={detailUser.isActive ? 'success' : 'danger'}>
                  {detailUser.isActive ? 'Active' : 'Disabled'}
                </Badge>
              </div>
              <div>
                <p className="text-[#64748B]">Last Login</p>
                <p className="font-semibold text-[#0F1E36]">
                  {detailUser.lastLogin ? new Date(detailUser.lastLogin).toLocaleString() : 'Never'}
                </p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Effective Permissions ({detailUser.permissions?.length || 0})
              </p>
              <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
                {(detailUser.permissions || []).map((perm) => (
                  <span
                    key={perm}
                    className="rounded-md border border-[#E5E2DA] bg-white px-2 py-0.5 font-mono text-[11px] text-[#0F1E36]"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
