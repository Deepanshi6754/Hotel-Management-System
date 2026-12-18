import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Building2, Check, Globe, Plus, Save, Star, Upload } from 'lucide-react';
import {
  createHotel,
  fetchCurrentHotel,
  fetchHotels,
  switchHotel,
  updateCurrentHotel,
  updateHotelLogo,
} from '../../redux/hotelSlice';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import AddressForm from '../../components/common/AddressForm';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { ROUTES } from '../../constants/routes';

const HOTEL_TYPES = [
  { value: 'luxury', label: 'Luxury Hotel' },
  { value: 'boutique', label: 'Boutique Hotel' },
  { value: 'resort', label: 'Resort' },
  { value: 'business', label: 'Business Hotel' },
  { value: 'budget', label: 'Budget Stay' },
  { value: 'serviced_apartment', label: 'Serviced Apartment' },
  { value: 'other', label: 'Other' },
];

export default function HotelProfilePage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isSettingsTab =
    location.pathname === ROUTES.ADMIN_SETTINGS || location.pathname === ROUTES.HOTEL_SETTINGS;

  const { current: hotel, hotels = [], loading, saving } = useSelector((state) => state.hotel);

  const [tab, setTab] = useState(isSettingsTab ? 'settings' : 'profile');
  const [form, setForm] = useState({
    hotelName: '',
    hotelType: 'boutique',
    starRating: 4,
    email: '',
    phone: '',
    website: '',
    description: '',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    currency: 'USD',
    timezone: 'UTC',
    status: 'active',
    address: { street: '', city: '', state: '', country: '', postalCode: '' },
    taxSettings: {
      taxEnabled: true,
      taxName: 'Occupancy & VAT',
      taxRate: 12,
      taxNumber: '',
      serviceChargeEnabled: false,
      serviceChargeRate: 0,
    },
  });

  const [logoUrl, setLogoUrl] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newHotelForm, setNewHotelForm] = useState({
    hotelName: '',
    hotelType: 'boutique',
    starRating: 4,
    currency: 'USD',
    email: '',
    phone: '',
  });

  useEffect(() => {
    setTab(
      location.pathname === ROUTES.ADMIN_SETTINGS || location.pathname === ROUTES.HOTEL_SETTINGS
        ? 'settings'
        : 'profile'
    );
  }, [location.pathname]);

  useEffect(() => {
    if (!hotel) dispatch(fetchCurrentHotel());
    if (!hotels.length) dispatch(fetchHotels());
  }, [dispatch, hotel, hotels.length]);

  useEffect(() => {
    if (hotel) {
      setForm({
        hotelName: hotel.hotelName || '',
        hotelType: hotel.hotelType || 'boutique',
        starRating: hotel.starRating || 4,
        email: hotel.email || '',
        phone: hotel.phone || '',
        website: hotel.website || '',
        description: hotel.description || '',
        checkInTime: hotel.checkInTime || '14:00',
        checkOutTime: hotel.checkOutTime || '11:00',
        currency: hotel.currency || 'USD',
        timezone: hotel.timezone || 'UTC',
        status: hotel.status || 'active',
        address: {
          street: hotel.address?.street || '',
          city: hotel.address?.city || '',
          state: hotel.address?.state || '',
          country: hotel.address?.country || '',
          postalCode: hotel.address?.postalCode || '',
        },
        taxSettings: {
          taxEnabled: hotel.taxSettings?.taxEnabled ?? true,
          taxName: hotel.taxSettings?.taxName || 'VAT / Occupancy Tax',
          taxRate: hotel.taxSettings?.taxRate ?? 12,
          taxNumber: hotel.taxSettings?.taxNumber || '',
          serviceChargeEnabled: hotel.taxSettings?.serviceChargeEnabled ?? false,
          serviceChargeRate: hotel.taxSettings?.serviceChargeRate ?? 0,
        },
      });
      setLogoUrl(hotel.logo || '');
    }
  }, [hotel]);

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      updateCurrentHotel({
        ...form,
        starRating: Number(form.starRating),
        taxSettings: {
          ...form.taxSettings,
          taxRate: Number(form.taxSettings.taxRate),
          serviceChargeRate: Number(form.taxSettings.serviceChargeRate),
        },
      })
    );
    if (updateCurrentHotel.fulfilled.match(res)) {
      toast.success('Hotel settings updated');
    } else {
      toast.error(res.payload || 'Failed to update hotel');
    }
  };

  const handleLogoSave = async () => {
    const res = await dispatch(updateHotelLogo({ logo: logoUrl }));
    if (updateHotelLogo.fulfilled.match(res)) {
      toast.success('Property logo updated');
    } else {
      toast.error(res.payload || 'Failed to update logo');
    }
  };

  const handleCreateProperty = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      createHotel({
        ...newHotelForm,
        starRating: Number(newHotelForm.starRating),
      })
    );
    if (createHotel.fulfilled.match(res)) {
      toast.success('New hotel property created');
      setCreateOpen(false);
      setNewHotelForm({ hotelName: '', hotelType: 'boutique', starRating: 4, currency: 'USD', email: '', phone: '' });
      dispatch(fetchHotels());
    } else {
      toast.error(res.payload || 'Failed to create property');
    }
  };

  const handleSwitchProperty = async (id) => {
    const res = await dispatch(switchHotel(id));
    if (switchHotel.fulfilled.match(res)) {
      toast.success('Switched active hotel');
    } else {
      toast.error(res.payload || 'Could not switch property');
    }
  };

  if (loading && !hotel) {
    return <LoadingSkeleton rows={6} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotel Profile & Property Setup"
        subtitle="Configure brand details, policies, tax calculation rules, and multi-property workspace"
        actions={
          <Button
            className="bg-[#0F1E36] text-white hover:bg-[#193056]"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Property
          </Button>
        }
      />

      <div className="flex gap-2 border-b border-[#E5E2DA] pb-2">
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'profile' ? 'bg-[#0F1E36] text-white' : 'text-[#64748B] hover:bg-white'
          }`}
        >
          Property Profile
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'settings' ? 'bg-[#0F1E36] text-white' : 'text-[#64748B] hover:bg-white'
          }`}
        >
          Policies & Tax Rules
        </button>
        <button
          type="button"
          onClick={() => setTab('properties')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'properties' ? 'bg-[#0F1E36] text-white' : 'text-[#64748B] hover:bg-white'
          }`}
        >
          Properties ({hotels.length})
        </button>
      </div>

      {tab === 'properties' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((h) => {
            const isCurrent = String(h._id) === String(hotel?._id);
            return (
              <Card key={h._id} className={`border ${isCurrent ? 'border-[#C89B3C]' : 'border-[#E5E2DA]'}`}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F1E36] text-[#C89B3C]">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#0F1E36]">{h.hotelName}</h3>
                        <p className="text-xs capitalize text-[#64748B]">
                          {String(h.hotelType || '').replace(/_/g, ' ')} • {h.currency || 'USD'}
                        </p>
                      </div>
                    </div>
                    {isCurrent && <Badge variant="success">Active</Badge>}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[#C89B3C]">
                    {Array.from({ length: h.starRating || 3 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  {!isCurrent && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => handleSwitchProperty(h._id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Switch to Property
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {tab === 'profile' ? (
            <>
              <Card className="border-[#E5E2DA]">
                <CardHeader>
                  <CardTitle>Brand Identity & Contact</CardTitle>
                  <CardDescription>Displayed on guest folios, invoices, and property operations</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Hotel Name"
                    value={form.hotelName}
                    onChange={(e) => setForm((f) => ({ ...f, hotelName: e.target.value }))}
                    required
                  />
                  <Select
                    label="Hotel Category"
                    value={form.hotelType}
                    onChange={(e) => setForm((f) => ({ ...f, hotelType: e.target.value }))}
                    options={HOTEL_TYPES}
                    placeholder=""
                  />
                  <Input
                    label="Star Rating (1-5)"
                    type="number"
                    min={1}
                    max={5}
                    value={form.starRating}
                    onChange={(e) => setForm((f) => ({ ...f, starRating: e.target.value }))}
                  />
                  <Input
                    label="Official Email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                  <Input
                    label="Contact Phone"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                  <Input
                    label="Website URL"
                    placeholder="https://example.com"
                    value={form.website}
                    onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                  />
                  <div className="sm:col-span-2">
                    <Textarea
                      label="Property Description"
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-[#E5E2DA]">
                <CardHeader>
                  <CardTitle>Logo & Address</CardTitle>
                  <CardDescription>Hosted image URL or branding asset and street address</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <Input
                        label="Logo Image URL"
                        placeholder="https://..."
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                      />
                    </div>
                    <Button type="button" variant="outline" onClick={handleLogoSave} loading={saving}>
                      <Upload className="h-4 w-4" />
                      Save Logo
                    </Button>
                  </div>
                  <AddressForm
                    value={form.address}
                    onChange={(addr) => setForm((f) => ({ ...f, address: addr }))}
                  />
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="border-[#E5E2DA]">
                <CardHeader>
                  <CardTitle>Operations & Currency</CardTitle>
                  <CardDescription>Default stay timing and regional formatting</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Standard Check-In Time"
                    type="time"
                    value={form.checkInTime}
                    onChange={(e) => setForm((f) => ({ ...f, checkInTime: e.target.value }))}
                  />
                  <Input
                    label="Standard Check-Out Time"
                    type="time"
                    value={form.checkOutTime}
                    onChange={(e) => setForm((f) => ({ ...f, checkOutTime: e.target.value }))}
                  />
                  <Input
                    label="Currency (ISO 3-letter)"
                    maxLength={3}
                    value={form.currency}
                    onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value.toUpperCase() }))}
                  />
                  <Input
                    label="Timezone"
                    value={form.timezone}
                    onChange={(e) => setForm((f) => ({ ...f, timezone: e.target.value }))}
                  />
                </CardContent>
              </Card>

              <Card className="border-[#E5E2DA]">
                <CardHeader>
                  <CardTitle>Tax & Folio Rules</CardTitle>
                  <CardDescription>Applied server-side on reservations and guest invoices</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-[#0F1E36]">
                    <input
                      type="checkbox"
                      checked={form.taxSettings.taxEnabled}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          taxSettings: { ...f.taxSettings, taxEnabled: e.target.checked },
                        }))
                      }
                    />
                    Enable Hotel Taxes on Room Nights & Taxable Services
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Tax Label"
                      value={form.taxSettings.taxName}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          taxSettings: { ...f.taxSettings, taxName: e.target.value },
                        }))
                      }
                    />
                    <Input
                      label="Tax Rate (%)"
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      value={form.taxSettings.taxRate}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          taxSettings: { ...f.taxSettings, taxRate: e.target.value },
                        }))
                      }
                    />
                    <Input
                      label="Tax Registration ID"
                      value={form.taxSettings.taxNumber}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          taxSettings: { ...f.taxSettings, taxNumber: e.target.value },
                        }))
                      }
                    />
                    <Input
                      label="Service Charge (%)"
                      type="number"
                      step="0.1"
                      min={0}
                      max={100}
                      value={form.taxSettings.serviceChargeRate}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          taxSettings: { ...f.taxSettings, serviceChargeRate: e.target.value },
                        }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white hover:bg-[#193056]">
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </form>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Additional Property" maxWidth="max-w-md">
        <form onSubmit={handleCreateProperty} className="space-y-4">
          <Input
            label="Property Name"
            value={newHotelForm.hotelName}
            onChange={(e) => setNewHotelForm((f) => ({ ...f, hotelName: e.target.value }))}
            required
          />
          <Select
            label="Category"
            value={newHotelForm.hotelType}
            onChange={(e) => setNewHotelForm((f) => ({ ...f, hotelType: e.target.value }))}
            options={HOTEL_TYPES}
            placeholder=""
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Star Rating"
              type="number"
              min={1}
              max={5}
              value={newHotelForm.starRating}
              onChange={(e) => setNewHotelForm((f) => ({ ...f, starRating: e.target.value }))}
            />
            <Input
              label="Currency"
              maxLength={3}
              value={newHotelForm.currency}
              onChange={(e) => setNewHotelForm((f) => ({ ...f, currency: e.target.value.toUpperCase() }))}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={newHotelForm.email}
            onChange={(e) => setNewHotelForm((f) => ({ ...f, email: e.target.value }))}
          />
          <Input
            label="Phone"
            value={newHotelForm.phone}
            onChange={(e) => setNewHotelForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white hover:bg-[#193056]">
              <Globe className="h-4 w-4" />
              Create Property
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
