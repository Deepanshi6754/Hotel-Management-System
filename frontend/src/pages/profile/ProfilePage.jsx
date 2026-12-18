import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  fetchSessions,
  logoutAll,
  revokeSession,
  updateAvatar,
  updateProfile,
} from '../../redux/authSlice';
import PageHeader from '../../components/layout/PageHeader';
import ProfileCard from '../../components/profile/ProfileCard';
import SessionList from '../../components/profile/SessionList';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { getPanelRoute } from '../../constants/routes';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user, sessions, profileSaving } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);

  useEffect(() => {
    dispatch(fetchSessions());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '' });
      setAvatarUrl(user.avatar || '');
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await dispatch(updateProfile(form));
    if (updateProfile.fulfilled.match(res)) {
      toast.success('Profile updated');
    } else {
      toast.error(res.payload || 'Failed to update profile');
    }
  };

  const handleSaveAvatar = async (e) => {
    e.preventDefault();
    const res = await dispatch(updateAvatar({ avatar: avatarUrl }));
    if (updateAvatar.fulfilled.match(res)) {
      toast.success('Avatar updated');
    } else {
      toast.error(res.payload || 'Failed to update avatar');
    }
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await dispatch(updateAvatar(formData));
    if (updateAvatar.fulfilled.match(res)) {
      toast.success('Avatar uploaded');
    } else {
      toast.error(res.payload || 'Upload failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Security"
        subtitle="Manage your personal information, avatar, password, and active device sessions."
        actions={
          <Link to={getPanelRoute(user?.role, '/change-password')}>
            <Button variant="outline">Change Password</Button>
          </Link>
        }
      />

      <ProfileCard user={user} />

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveProfile} className="space-y-4 rounded-2xl border border-[#E9E7E2] bg-white p-6 shadow-xs">
          <h3 className="text-base font-semibold text-[#171A1F]">Personal Details</h3>
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Button type="submit" loading={profileSaving} className="bg-[#171A1F] text-white hover:bg-[#252525]">
            Save Profile
          </Button>
        </form>

        <form onSubmit={handleSaveAvatar} className="space-y-4 rounded-2xl border border-[#E9E7E2] bg-white p-6 shadow-xs">
          <h3 className="text-base font-semibold text-[#171A1F]">Profile Avatar</h3>
          <Input
            label="Avatar Image URL"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
          />
          <div>
            <label htmlFor="profile-avatar-upload" className="mb-1.5 block text-xs font-semibold tracking-wide text-[#0F1E36]">
              Or Upload Image
            </label>
            <input
              id="profile-avatar-upload"
              type="file"
              aria-label="Upload profile avatar image"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarFile}
              className="block w-full text-xs text-[#64748B] file:mr-3 file:rounded-xl file:border file:border-[#E6E1D6] file:bg-[#FAF8F4] file:px-3 file:py-2 file:font-medium file:text-[#0F1E36] hover:file:border-[#C89B3C]"
            />
          </div>
          <Button type="submit" variant="outline">
            Update Avatar URL
          </Button>
        </form>
      </div>

      <SessionList
        sessions={sessions}
        onRevoke={async (id) => {
          const res = await dispatch(revokeSession(id));
          if (revokeSession.fulfilled.match(res)) toast.success('Session revoked');
        }}
        onRequestLogoutAll={() => setConfirmLogoutAll(true)}
      />

      <ConfirmDialog
        isOpen={confirmLogoutAll}
        onClose={() => setConfirmLogoutAll(false)}
        title="Logout From All Devices?"
        message="This will revoke every active refresh session across all browsers and devices, including this one."
        confirmLabel="Logout All Devices"
        onConfirm={async () => {
          await dispatch(logoutAll());
          setConfirmLogoutAll(false);
          toast.success('Signed out from all devices');
        }}
      />
    </div>
  );
}
