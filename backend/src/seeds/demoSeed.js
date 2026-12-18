import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

import Hotel from '../models/Hotel.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import RoomType from '../models/RoomType.js';
import Room from '../models/Room.js';
import Guest from '../models/Guest.js';
import Reservation from '../models/Reservation.js';
import Stay from '../models/Stay.js';
import HousekeepingTask from '../models/HousekeepingTask.js';
import MaintenanceRequest from '../models/MaintenanceRequest.js';
import Service from '../models/Service.js';
import ServiceRequest from '../models/ServiceRequest.js';
import Invoice from '../models/Invoice.js';
import InvoiceItem from '../models/InvoiceItem.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';
import AuditLog from '../models/AuditLog.js';

import { seedSystemRbac, getPermissionsForRole } from '../utils/rbacSeed.js';
import { ensureInvoiceForReservation, addInvoiceItem, recalculateInvoiceTotals } from '../services/invoiceService.js';
import { recordPaymentInSession, refundPayment } from '../services/paymentService.js';
import { getDashboardReport, getComprehensiveAnalytics } from '../services/reportService.js';
import { getCustomerDashboard } from '../services/customerService.js';

export const DEMO_HOTEL_SLUG = 'hotelease-grand-palace';
export const DEMO_PASSWORD = process.env.DEMO_DEFAULT_PASSWORD || 'DemoPass@2026';

export const DEMO_ACCOUNTS = [
  {
    name: 'Victoria Sterling',
    email: 'owner@grandpalace.demo',
    phone: '+1-555-019-1001',
    role: 'hotel_owner',
    label: 'Hotel Owner / Admin',
  },
  {
    name: 'Arthur Pendelton',
    email: 'gm@grandpalace.demo',
    phone: '+1-555-019-1002',
    role: 'general_manager',
    label: 'General Manager',
  },
  {
    name: 'Maya Lin',
    email: 'frontdesk@grandpalace.demo',
    phone: '+1-555-019-1003',
    role: 'front_desk',
    label: 'Front Desk Agent',
  },
  {
    name: 'Liam OConnor',
    email: 'reception@grandpalace.demo',
    phone: '+1-555-019-1004',
    role: 'front_desk',
    label: 'Receptionist',
  },
  {
    name: 'Nadia Kapoor',
    email: 'reservations@grandpalace.demo',
    phone: '+1-555-019-1005',
    role: 'reservation_manager',
    label: 'Reservation Manager',
  },
  {
    name: 'Rosa Morales',
    email: 'hkmanager@grandpalace.demo',
    phone: '+1-555-019-1006',
    role: 'housekeeping_manager',
    label: 'Housekeeping Manager',
  },
  {
    name: 'Elena Kim',
    email: 'housekeeping@grandpalace.demo',
    phone: '+1-555-019-1007',
    role: 'housekeeping_staff',
    label: 'Housekeeping Staff',
  },
  {
    name: 'Tariq Hassan',
    email: 'maintenance@grandpalace.demo',
    phone: '+1-555-019-1008',
    role: 'maintenance_staff',
    label: 'Maintenance Engineer',
  },
  {
    name: 'Hannah Becker',
    email: 'accountant@grandpalace.demo',
    phone: '+1-555-019-1009',
    role: 'accountant',
    label: 'Hotel Accountant',
  },
  {
    name: 'Alex Morgan',
    email: 'alex.morgan@guest.demo',
    phone: '+1-555-019-2001',
    role: 'customer',
    label: 'Demo Customer (Past & Upcoming Stay)',
  },
  {
    name: 'Priya Nair',
    email: 'priya.nair@guest.demo',
    phone: '+1-555-019-2002',
    role: 'customer',
    label: 'Demo Customer (Active Stay + Service Requests)',
  },
  {
    name: 'Carlos Mendez',
    email: 'carlos.mendez@guest.demo',
    phone: '+1-555-019-2003',
    role: 'customer',
    label: 'Demo Customer (Today Check-In Ready)',
  },
];

const parseDbName = (uri) => {
  const withoutQuery = String(uri || '').split('?')[0];
  const parts = withoutQuery.split('/');
  return parts[parts.length - 1] || '';
};

export const assertSafeDemoEnvironment = () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SAFETY BLOCK: Demo seed/reset cannot run when NODE_ENV=production.');
  }

  const demoUri = process.env.DEMO_DATABASE_URI || 'mongodb://127.0.0.1:27017/hotelease_demo';
  const prodUri = process.env.MONGODB_URI || process.env.MONGO_URI || '';
  const dbName = parseDbName(demoUri);

  if (!dbName || !dbName.toLowerCase().includes('demo')) {
    throw new Error(
      `SAFETY BLOCK: Target database "${dbName}" must be an isolated demo database (name containing "demo").`
    );
  }

  if (prodUri && prodUri === demoUri && process.env.DEMO_MODE !== 'true') {
    throw new Error(
      'SAFETY BLOCK: DEMO_DATABASE_URI matches MONGODB_URI without explicit DEMO_MODE=true.'
    );
  }

  return demoUri;
};

const dayAtOffset = (daysOffset, hour = 14, minute = 0) => {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  return d;
};

const ensureDemoUser = async (account, hotelId, roleMap) => {
  const existing = await User.findOne({ email: account.email.toLowerCase() });
  if (existing) return existing;

  const isCustomer = account.role === 'customer';
  const roleDoc = roleMap[account.role];
  return User.create({
    name: account.name,
    email: account.email.toLowerCase(),
    phone: account.phone,
    password: DEMO_PASSWORD,
    role: account.role,
    roleRef: roleDoc?._id || null,
    hotelId: isCustomer ? null : hotelId,
    hotelIds: isCustomer ? [] : hotelId ? [hotelId] : [],
    permissions: getPermissionsForRole(account.role),
    isEmailVerified: true,
    isActive: true,
  });
};

export const resetDemoDatabase = async () => {
  const demoUri = assertSafeDemoEnvironment();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(demoUri, { serverSelectionTimeoutMS: 5000 });
  }
  const activeDbName = mongoose.connection.name;
  if (!activeDbName.toLowerCase().includes('demo')) {
    throw new Error(`SAFETY BLOCK: Refusing to drop non-demo database "${activeDbName}".`);
  }
  await mongoose.connection.db.dropDatabase();
  return { droppedDatabase: activeDbName };
};

export const runDemoSeed = async () => {
  const demoUri = assertSafeDemoEnvironment();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(demoUri, { serverSelectionTimeoutMS: 5000 });
  }

  await seedSystemRbac();
  const roleDocs = await Role.find({ hotelId: null }).lean();
  const roleMap = Object.fromEntries(roleDocs.map((r) => [r.slug, r]));

  // 1. Owner first so Hotel has a valid ownerId
  const ownerDef = DEMO_ACCOUNTS.find((a) => a.role === 'hotel_owner');
  const owner = await ensureDemoUser(ownerDef, null, roleMap);

  // 2. Demo Hotel (Idempotent)
  let hotel = await Hotel.findOne({ slug: DEMO_HOTEL_SLUG });
  if (!hotel) {
    hotel = await Hotel.create({
      hotelName: 'HotelEase Grand Palace',
      slug: DEMO_HOTEL_SLUG,
      description:
        'Flagship five-star urban sanctuary offering curated suites, artisanal dining, wellness spa, and digital-first hospitality.',
      ownerId: owner._id,
      email: 'concierge@grandpalace.hotelease.demo',
      phone: '+1-555-019-2026',
      website: 'https://grandpalace.hotelease.demo',
      address: {
        street: '742 Royal Boulevard',
        city: 'Metropolis',
        state: 'NY',
        country: 'USA',
        postalCode: '10001',
      },
      hotelType: 'luxury',
      starRating: 5,
      checkInTime: '14:00',
      checkOutTime: '11:00',
      currency: 'USD',
      timezone: 'America/New_York',
      taxSettings: {
        taxEnabled: true,
        taxName: 'Occupancy & VAT Tax',
        taxRate: 12,
        taxNumber: 'DEMO-VAT-90421',
        serviceChargeEnabled: true,
        serviceChargeRate: 5,
      },
      status: 'active',
      subscriptionPlan: 'enterprise',
    });
  }

  if (!owner.hotelId || String(owner.hotelId) !== String(hotel._id)) {
    await User.findByIdAndUpdate(owner._id, {
      $set: { hotelId: hotel._id },
      $addToSet: { hotelIds: hotel._id },
    });
    owner.hotelId = hotel._id;
  }

  // 3. Remaining Staff & Customer Accounts
  const usersByEmail = { [owner.email]: owner };
  for (const acc of DEMO_ACCOUNTS) {
    if (acc.email === owner.email) continue;
    const u = await ensureDemoUser(acc, hotel._id, roleMap);
    usersByEmail[u.email] = u;
  }

  // 4. Room Types (5 categories)
  const roomTypeSpecs = [
    {
      name: 'Standard Room',
      slug: 'standard-room',
      description: 'Refined urban retreat with plush queen bedding, workspace, and high-speed Wi-Fi.',
      basePrice: 120,
      maxAdults: 2,
      maxChildren: 1,
      bedType: 'queen',
      bedCount: 1,
      roomSize: 280,
      amenities: ['Wi-Fi', 'Smart TV', 'Air Conditioning', 'Coffee Maker', 'Work Desk'],
    },
    {
      name: 'Deluxe Room',
      slug: 'deluxe-room',
      description: 'Corner sanctuary featuring floor-to-ceiling windows, king bed, and rainfall shower.',
      basePrice: 185,
      maxAdults: 2,
      maxChildren: 2,
      bedType: 'king',
      bedCount: 1,
      roomSize: 360,
      amenities: ['Wi-Fi', 'Smart TV', 'Minibar', 'Air Conditioning', 'Rain Shower', 'City View'],
    },
    {
      name: 'Executive Suite',
      slug: 'executive-suite',
      description: 'Separate parlor lounge, executive workstation, espresso bar, and evening turndown service.',
      basePrice: 290,
      maxAdults: 3,
      maxChildren: 2,
      bedType: 'king',
      bedCount: 1,
      roomSize: 540,
      amenities: ['Wi-Fi', 'Lounge Area', 'Espresso Machine', 'Minibar', 'Soaking Tub', 'Bathtub'],
    },
    {
      name: 'Family Room',
      slug: 'family-room',
      description: 'Spacious dual-bed accommodation designed for families traveling together.',
      basePrice: 240,
      maxAdults: 4,
      maxChildren: 2,
      bedType: 'twin',
      bedCount: 2,
      roomSize: 460,
      amenities: ['Wi-Fi', 'Smart TV', 'Connecting Option', 'Mini Fridge', 'Cribs Available'],
    },
    {
      name: 'Presidential Suite',
      slug: 'presidential-suite',
      description: 'Top-floor penthouse suite with private dining terrace, butler pantry, and panoramic skyline views.',
      basePrice: 650,
      maxAdults: 4,
      maxChildren: 2,
      bedType: 'suite',
      bedCount: 2,
      roomSize: 1100,
      amenities: ['Private Terrace', 'Dining Salon', 'Jacuzzi', 'Butler Pantry', 'Airport Chauffeur'],
    },
  ];

  const roomTypes = {};
  for (const rtSpec of roomTypeSpecs) {
    let rt = await RoomType.findOne({ hotelId: hotel._id, slug: rtSpec.slug });
    if (!rt) {
      rt = await RoomType.create({ ...rtSpec, hotelId: hotel._id, status: 'active' });
    }
    roomTypes[rt.slug] = rt;
  }

  // 5. Physical Rooms (12 rooms)
  const roomSpecs = [
    { roomNumber: '101', type: 'standard-room', floor: '1', status: 'available', hk: 'clean', maint: 'none' },
    { roomNumber: '102', type: 'standard-room', floor: '1', status: 'cleaning', hk: 'dirty', maint: 'none', notes: 'Post check-out turnover queued' },
    { roomNumber: '103', type: 'standard-room', floor: '1', status: 'maintenance', hk: 'clean', maint: 'critical', notes: 'Main shutoff valve repair underway' },
    { roomNumber: '201', type: 'deluxe-room', floor: '2', status: 'available', hk: 'ready', maint: 'none' },
    { roomNumber: '202', type: 'deluxe-room', floor: '2', status: 'occupied', hk: 'clean', maint: 'none' },
    { roomNumber: '203', type: 'deluxe-room', floor: '2', status: 'reserved', hk: 'inspected', maint: 'none' },
    { roomNumber: '301', type: 'executive-suite', floor: '3', status: 'occupied', hk: 'clean', maint: 'none' },
    { roomNumber: '302', type: 'executive-suite', floor: '3', status: 'available', hk: 'clean', maint: 'minor', notes: 'HVAC calibration scheduled' },
    { roomNumber: '401', type: 'family-room', floor: '4', status: 'reserved', hk: 'ready', maint: 'none' },
    { roomNumber: '402', type: 'family-room', floor: '4', status: 'available', hk: 'clean', maint: 'none' },
    { roomNumber: '501', type: 'presidential-suite', floor: '5', status: 'available', hk: 'inspected', maint: 'minor' },
    { roomNumber: '502', type: 'presidential-suite', floor: '5', status: 'dirty', hk: 'dirty', maint: 'none', notes: 'Deep clean in progress' },
  ];

  const rooms = {};
  for (const rSpec of roomSpecs) {
    let room = await Room.findOne({ hotelId: hotel._id, roomNumber: rSpec.roomNumber });
    if (!room) {
      room = await Room.create({
        hotelId: hotel._id,
        roomNumber: rSpec.roomNumber,
        roomTypeId: roomTypes[rSpec.type]._id,
        floor: rSpec.floor,
        status: rSpec.status,
        housekeepingStatus: rSpec.hk,
        maintenanceStatus: rSpec.maint,
        amenities: roomTypes[rSpec.type].amenities,
        notes: rSpec.notes || '',
      });
    }
    rooms[rSpec.roomNumber] = room;
  }

  // 6. Services Catalog
  const serviceSpecs = [
    { name: 'Gourmet Breakfast Buffet', category: 'breakfast', price: 35, taxable: true, description: 'Full artisan hot breakfast served 6:30 AM – 10:30 AM or in-room.' },
    { name: 'Express Laundry & Pressing', category: 'laundry', price: 28, taxable: true, description: 'Same-day wash, press, and garment care returned within 4 hours.' },
    { name: 'Airport Chauffeur Pickup', category: 'airport_pickup', price: 65, taxable: true, description: 'Private executive sedan transfer between airport terminals and hotel.' },
    { name: 'In-Room Midnight Dining', category: 'room_service', price: 42, taxable: true, description: '24-hour chef selection delivered hot to your suite.' },
    { name: 'Aromatherapy Spa Session', category: 'spa', price: 110, taxable: true, description: '60-minute holistic massage & thermal lounge access.' },
    { name: 'Extra Rollaway Bed', category: 'extra_bed', price: 45, taxable: true, description: 'Comfortable single rollaway bed with luxury linens.' },
  ];

  const services = {};
  for (const sSpec of serviceSpecs) {
    let svc = await Service.findOne({ hotelId: hotel._id, name: sSpec.name });
    if (!svc) {
      svc = await Service.create({ ...sSpec, hotelId: hotel._id, isActive: true });
    }
    services[svc.name] = svc;
  }

  // 7. Guests Directory (linked to demo customer portal accounts + walk-in/corporate guests)
  const guestSpecs = [
    {
      key: 'alex',
      userId: usersByEmail['alex.morgan@guest.demo']._id,
      firstName: 'Alex',
      lastName: 'Morgan',
      email: 'alex.morgan@guest.demo',
      phone: '+1-555-019-2001',
      nationality: 'USA',
      city: 'Boston',
      country: 'USA',
      idProofType: 'passport',
      idProofNumber: 'DEMO-P-44102',
    },
    {
      key: 'priya',
      userId: usersByEmail['priya.nair@guest.demo']._id,
      firstName: 'Priya',
      lastName: 'Nair',
      email: 'priya.nair@guest.demo',
      phone: '+1-555-019-2002',
      nationality: 'India',
      city: 'Seattle',
      country: 'USA',
      idProofType: 'passport',
      idProofNumber: 'DEMO-P-88319',
    },
    {
      key: 'carlos',
      userId: usersByEmail['carlos.mendez@guest.demo']._id,
      firstName: 'Carlos',
      lastName: 'Mendez',
      email: 'carlos.mendez@guest.demo',
      phone: '+1-555-019-2003',
      nationality: 'Spain',
      city: 'Miami',
      country: 'USA',
      idProofType: 'drivers_license',
      idProofNumber: 'DEMO-DL-21905',
    },
    {
      key: 'elena',
      userId: null,
      firstName: 'Elena',
      lastName: 'Rostova',
      email: 'elena.rostova@corporate.demo',
      phone: '+1-555-019-3004',
      nationality: 'Canada',
      city: 'Toronto',
      country: 'Canada',
      idProofType: 'national_id',
      idProofNumber: 'DEMO-ID-55190',
    },
    {
      key: 'marcus',
      userId: null,
      firstName: 'Marcus',
      lastName: 'Vance',
      email: 'marcus.vance@corporate.demo',
      phone: '+1-555-019-3005',
      nationality: 'UK',
      city: 'London',
      country: 'UK',
      idProofType: 'passport',
      idProofNumber: 'DEMO-P-99301',
    },
  ];

  const guests = {};
  for (const gSpec of guestSpecs) {
    let g = await Guest.findOne({ hotelId: hotel._id, email: gSpec.email });
    if (!g) {
      const { key, ...rest } = gSpec;
      g = await Guest.create({ ...rest, hotelId: hotel._id });
    }
    guests[gSpec.key] = g;
  }

  // Helper for server-accurate pricing snapshot
  const calcResPricing = (roomType, nights, discount = 0) => {
    const rate = Number(roomType.basePrice || 0);
    const subtotal = rate * nights;
    const safeDiscount = Math.min(subtotal, Math.max(0, discount));
    const taxes = Number((((subtotal - safeDiscount) * 12) / 100).toFixed(2));
    const totalAmount = Number((subtotal - safeDiscount + taxes).toFixed(2));
    return { rate, discount: safeDiscount, taxes, totalAmount };
  };

  // 8. Reservations, Stays, ServiceRequests, Invoices & Payments (Idempotent by reservationNumber)
  const frontDesk = usersByEmail['frontdesk@grandpalace.demo'];
  const hkStaff = usersByEmail['housekeeping@grandpalace.demo'];
  const hkManager = usersByEmail['hkmanager@grandpalace.demo'];
  const maintStaff = usersByEmail['maintenance@grandpalace.demo'];

  const createDemoScenario = async ({
    reservationNumber,
    guestKey,
    roomNumber,
    roomTypeSlug,
    checkInOffset,
    checkOutOffset,
    reservationStatus,
    bookingSource,
    discount = 0,
    specialRequests = '',
    onNew,
  }) => {
    let reservation = await Reservation.findOne({ hotelId: hotel._id, reservationNumber });
    if (reservation) return reservation;

    const nights = Math.max(1, checkOutOffset - checkInOffset);
    const rt = roomTypes[roomTypeSlug];
    const pricing = calcResPricing(rt, nights, discount);
    const guest = guests[guestKey];
    const room = roomNumber ? rooms[roomNumber] : null;

    reservation = await Reservation.create({
      hotelId: hotel._id,
      reservationNumber,
      guestId: guest._id,
      roomTypeId: rt._id,
      roomId: room?._id || null,
      checkInDate: dayAtOffset(checkInOffset, 14, 0),
      checkOutDate: dayAtOffset(checkOutOffset, 11, 0),
      adults: 2,
      children: 0,
      nights,
      ...pricing,
      paymentStatus: 'pending',
      reservationStatus,
      specialRequests,
      bookingSource,
      createdBy: frontDesk._id,
    });

    if (onNew) {
      await onNew({ reservation, guest, room });
    }
    return reservation;
  };

  // A) Completed historical stay (Alex Morgan, -7d to -4d, Room 101, Paid + Breakfast + $25 discount)
  await createDemoScenario({
    reservationNumber: 'DEMO-RES-1001',
    guestKey: 'alex',
    roomNumber: '101',
    roomTypeSlug: 'standard-room',
    checkInOffset: -7,
    checkOutOffset: -4,
    reservationStatus: 'checked_out',
    bookingSource: 'website',
    discount: 25,
    specialRequests: 'High floor if possible',
    onNew: async ({ reservation, guest, room }) => {
      const stay = await Stay.create({
        hotelId: hotel._id,
        reservationId: reservation._id,
        guestId: guest._id,
        roomId: room._id,
        roomTypeId: reservation.roomTypeId,
        actualCheckInAt: dayAtOffset(-7, 15, 10),
        actualCheckOutAt: dayAtOffset(-4, 10, 45),
        idVerified: true,
        idProofType: guest.idProofType,
        idProofNumber: guest.idProofNumber,
        depositAmount: 100,
        checkedInBy: frontDesk._id,
        checkedOutBy: frontDesk._id,
        status: 'checked_out',
        notes: 'Demo historical completed stay',
      });
      let invoice = await ensureInvoiceForReservation(reservation, stay._id, owner._id);
      const added = await addInvoiceItem(owner, invoice._id, {
        serviceId: services['Gourmet Breakfast Buffet']._id,
        quantity: 2,
      });
      invoice = added.invoice;
      const settled = await recordPaymentInSession({
        hotelId: hotel._id,
        invoiceId: invoice._id,
        amount: invoice.balanceDue,
        method: 'card',
        transactionReference: 'DEMO-CARD-7001',
        receivedBy: frontDesk._id,
        notes: 'Demo settlement for completed stay',
      });
      await Payment.findByIdAndUpdate(settled.payment._id, { $set: { paidAt: dayAtOffset(-4, 10, 45) } });
      await Guest.findByIdAndUpdate(guest._id, { $inc: { totalStays: 1 } });
    },
  });

  // B) Completed historical stay with Refund history (Elena Rostova, -4d to -2d, Room 201, Paid + Refund record)
  await createDemoScenario({
    reservationNumber: 'DEMO-RES-1002',
    guestKey: 'elena',
    roomNumber: '201',
    roomTypeSlug: 'deluxe-room',
    checkInOffset: -4,
    checkOutOffset: -2,
    reservationStatus: 'checked_out',
    bookingSource: 'corporate',
    specialRequests: 'Airport chauffeur pickup requested',
    onNew: async ({ reservation, guest, room }) => {
      const stay = await Stay.create({
        hotelId: hotel._id,
        reservationId: reservation._id,
        guestId: guest._id,
        roomId: room._id,
        roomTypeId: reservation.roomTypeId,
        actualCheckInAt: dayAtOffset(-4, 14, 30),
        actualCheckOutAt: dayAtOffset(-2, 10, 15),
        idVerified: true,
        idProofType: guest.idProofType,
        idProofNumber: guest.idProofNumber,
        depositAmount: 100,
        checkedInBy: frontDesk._id,
        checkedOutBy: frontDesk._id,
        status: 'checked_out',
      });
      let invoice = await ensureInvoiceForReservation(reservation, stay._id, owner._id);
      const added = await addInvoiceItem(owner, invoice._id, {
        serviceId: services['Airport Chauffeur Pickup']._id,
        quantity: 1,
      });
      invoice = added.invoice;

      // Record a deposit & refund it (demonstrating refund ledger cleanly), then settle full total
      const tempDeposit = await recordPaymentInSession({
        hotelId: hotel._id,
        invoiceId: invoice._id,
        amount: 100,
        method: 'online',
        transactionReference: 'DEMO-REFUND-DEP-7002',
        receivedBy: frontDesk._id,
        notes: 'Demo duplicate deposit refunded to guest',
      });
      await refundPayment(owner, tempDeposit.payment._id);
      await Payment.findByIdAndUpdate(tempDeposit.payment._id, { $set: { paidAt: dayAtOffset(-3, 12, 0) } });

      invoice = await recalculateInvoiceTotals(invoice._id);
      const settled = await recordPaymentInSession({
        hotelId: hotel._id,
        invoiceId: invoice._id,
        amount: invoice.balanceDue,
        method: 'bank_transfer',
        transactionReference: 'DEMO-CORP-7003',
        receivedBy: frontDesk._id,
        notes: 'Demo corporate final settlement',
      });
      await Payment.findByIdAndUpdate(settled.payment._id, { $set: { paidAt: dayAtOffset(-2, 10, 15) } });
      await Guest.findByIdAndUpdate(guest._id, { $inc: { totalStays: 1 } });
    },
  });

  // C) Active Stay (Priya Nair, -1d to +2d, Room 202, Partially Paid, Open + Completed Service Requests!)
  let priyaStay = null;
  const priyaRes = await createDemoScenario({
    reservationNumber: 'DEMO-RES-1003',
    guestKey: 'priya',
    roomNumber: '202',
    roomTypeSlug: 'deluxe-room',
    checkInOffset: -1,
    checkOutOffset: 2,
    reservationStatus: 'checked_in',
    bookingSource: 'website',
    specialRequests: 'Feather-free pillows & late breakfast tray',
    onNew: async ({ reservation, guest, room }) => {
      priyaStay = await Stay.create({
        hotelId: hotel._id,
        reservationId: reservation._id,
        guestId: guest._id,
        roomId: room._id,
        roomTypeId: reservation.roomTypeId,
        actualCheckInAt: dayAtOffset(-1, 14, 20),
        idVerified: true,
        idProofType: guest.idProofType,
        idProofNumber: guest.idProofNumber,
        depositAmount: 200,
        checkedInBy: frontDesk._id,
        status: 'active',
        notes: 'Active demo stay ready for customer portal & checkout showcase',
      });

      await Room.findByIdAndUpdate(room._id, {
        $set: { status: 'occupied', currentGuest: guest._id, currentReservation: reservation._id },
      });

      let invoice = await ensureInvoiceForReservation(reservation, priyaStay._id, owner._id);

      const bfast = services['Gourmet Breakfast Buffet'];
      await addInvoiceItem(owner, invoice._id, { serviceId: bfast._id, quantity: 2 });
      await ServiceRequest.create({
        hotelId: hotel._id,
        userId: usersByEmail['priya.nair@guest.demo']._id,
        guestId: guest._id,
        stayId: priyaStay._id,
        reservationId: reservation._id,
        invoiceId: invoice._id,
        serviceId: bfast._id,
        serviceName: bfast.name,
        quantity: 2,
        unitPrice: bfast.price,
        total: bfast.price * 2,
        status: 'completed',
        notes: 'Delivered at 08:30 AM',
      });

      const laundry = services['Express Laundry & Pressing'];
      await addInvoiceItem(owner, invoice._id, { serviceId: laundry._id, quantity: 1 });
      await ServiceRequest.create({
        hotelId: hotel._id,
        userId: usersByEmail['priya.nair@guest.demo']._id,
        guestId: guest._id,
        stayId: priyaStay._id,
        reservationId: reservation._id,
        invoiceId: invoice._id,
        serviceId: laundry._id,
        serviceName: laundry.name,
        quantity: 1,
        unitPrice: laundry.price,
        total: laundry.price,
        status: 'requested',
        notes: 'Pickup two business shirts before 5 PM',
      });

      const spa = services['Aromatherapy Spa Session'];
      const added3 = await addInvoiceItem(owner, invoice._id, { serviceId: spa._id, quantity: 1 });
      invoice = added3.invoice;
      await ServiceRequest.create({
        hotelId: hotel._id,
        userId: usersByEmail['priya.nair@guest.demo']._id,
        guestId: guest._id,
        stayId: priyaStay._id,
        reservationId: reservation._id,
        invoiceId: invoice._id,
        serviceId: spa._id,
        serviceName: spa.name,
        quantity: 1,
        unitPrice: spa.price,
        total: spa.price,
        status: 'in_progress',
        notes: 'Evening wellness lounge slot confirmed',
      });

      // Partial payment recorded today -> populates Today's Revenue & Partial Invoice!
      await recordPaymentInSession({
        hotelId: hotel._id,
        invoiceId: invoice._id,
        amount: 200,
        method: 'upi',
        transactionReference: 'DEMO-UPI-8001',
        receivedBy: frontDesk._id,
        notes: 'Demo advance check-in deposit',
      });
    },
  });

  // D) Active Stay #2 (Marcus Vance, -2d to today, Room 301, Unpaid Folio -> Today's Departure Ready!)
  await createDemoScenario({
    reservationNumber: 'DEMO-RES-1004',
    guestKey: 'marcus',
    roomNumber: '301',
    roomTypeSlug: 'executive-suite',
    checkInOffset: -2,
    checkOutOffset: 0,
    reservationStatus: 'checked_in',
    bookingSource: 'corporate',
    specialRequests: 'Quiet suite away from elevator',
    onNew: async ({ reservation, guest, room }) => {
      const stay = await Stay.create({
        hotelId: hotel._id,
        reservationId: reservation._id,
        guestId: guest._id,
        roomId: room._id,
        roomTypeId: reservation.roomTypeId,
        actualCheckInAt: dayAtOffset(-2, 15, 0),
        idVerified: true,
        idProofType: guest.idProofType,
        idProofNumber: guest.idProofNumber,
        depositAmount: 0,
        checkedInBy: frontDesk._id,
        status: 'active',
        notes: 'Executive Suite departing today (checkout ready)',
      });

      await Room.findByIdAndUpdate(room._id, {
        $set: { status: 'occupied', currentGuest: guest._id, currentReservation: reservation._id },
      });

      const dining = services['In-Room Midnight Dining'];
      const invoice = await ensureInvoiceForReservation(reservation, stay._id, owner._id);
      await addInvoiceItem(owner, invoice._id, { serviceId: dining._id, quantity: 1 });
    },
  });

  // E) Today's Arrival Confirmed (Carlos Mendez, today to +2d, Room 203 — Ready for Check-In Demo!)
  await createDemoScenario({
    reservationNumber: 'DEMO-RES-1005',
    guestKey: 'carlos',
    roomNumber: '203',
    roomTypeSlug: 'deluxe-room',
    checkInOffset: 0,
    checkOutOffset: 2,
    reservationStatus: 'confirmed',
    bookingSource: 'direct',
    specialRequests: 'Early check-in if ready',
    onNew: async ({ reservation, guest, room }) => {
      await Room.findByIdAndUpdate(room._id, {
        $set: { status: 'reserved', currentGuest: guest._id, currentReservation: reservation._id },
      });
      await ensureInvoiceForReservation(reservation, null, frontDesk._id);
    },
  });

  // F) Upcoming Confirmed Reservation (Alex Morgan, +4d to +7d, Room 401)
  await createDemoScenario({
    reservationNumber: 'DEMO-RES-1006',
    guestKey: 'alex',
    roomNumber: '401',
    roomTypeSlug: 'family-room',
    checkInOffset: 4,
    checkOutOffset: 7,
    reservationStatus: 'confirmed',
    bookingSource: 'website',
    specialRequests: 'Family weekend stay',
    onNew: async ({ reservation }) => {
      await ensureInvoiceForReservation(reservation, null, owner._id);
    },
  });

  // G) Pending Reservation (Elena Rostova, +8d to +10d, Room 302)
  await createDemoScenario({
    reservationNumber: 'DEMO-RES-1007',
    guestKey: 'elena',
    roomNumber: '302',
    roomTypeSlug: 'executive-suite',
    checkInOffset: 8,
    checkOutOffset: 10,
    reservationStatus: 'pending',
    bookingSource: 'ota',
    specialRequests: 'Awaiting corporate PO confirmation',
  });

  // H) Cancelled Reservation (Carlos Mendez, +12d to +14d, Room 102)
  await createDemoScenario({
    reservationNumber: 'DEMO-RES-1008',
    guestKey: 'carlos',
    roomNumber: '102',
    roomTypeSlug: 'standard-room',
    checkInOffset: 12,
    checkOutOffset: 14,
    reservationStatus: 'cancelled',
    bookingSource: 'website',
    specialRequests: '[Cancelled]: Travel schedule changed',
  });

  // 9. Housekeeping Tasks (Idempotent check by count/tag in notes)
  const existingHkCount = await HousekeepingTask.countDocuments({ hotelId: hotel._id });
  if (existingHkCount === 0) {
    await HousekeepingTask.insertMany([
      {
        hotelId: hotel._id,
        roomId: rooms['102']._id,
        assignedTo: hkStaff._id,
        taskType: 'checkout_cleaning',
        priority: 'high',
        status: 'pending',
        notes: '[DEMO] Full sanitize & fresh linen turnover for Room 102',
        createdBy: hkManager._id,
      },
      {
        hotelId: hotel._id,
        roomId: rooms['502']._id,
        assignedTo: hkStaff._id,
        taskType: 'deep_clean',
        priority: 'urgent',
        status: 'in_progress',
        notes: '[DEMO] Presidential Suite carpet steam & terrace polish',
        createdBy: hkManager._id,
      },
      {
        hotelId: hotel._id,
        roomId: rooms['203']._id,
        assignedTo: hkManager._id,
        taskType: 'inspection',
        priority: 'medium',
        status: 'inspected',
        completedAt: dayAtOffset(0, 9, 30),
        notes: '[DEMO] Ready for VIP arrival DEMO-RES-1005',
        createdBy: hkManager._id,
      },
      {
        hotelId: hotel._id,
        roomId: rooms['101']._id,
        assignedTo: hkStaff._id,
        taskType: 'checkout_cleaning',
        priority: 'low',
        status: 'completed',
        completedAt: dayAtOffset(-1, 14, 0),
        notes: '[DEMO] Post check-out turnover completed',
        createdBy: hkManager._id,
      },
    ]);
  }

  // 10. Maintenance Requests (Idempotent check)
  const existingMaintCount = await MaintenanceRequest.countDocuments({ hotelId: hotel._id });
  if (existingMaintCount === 0) {
    await MaintenanceRequest.insertMany([
      {
        hotelId: hotel._id,
        roomId: rooms['103']._id,
        issue: 'plumbing',
        title: 'Main Bathroom Valve Replacement',
        description: '[DEMO] Hot water mixing valve leaking; room held under critical maintenance until pressure-tested.',
        priority: 'critical',
        assignedStaff: maintStaff._id,
        status: 'in_progress',
        notes: 'Replacement brass cartridge arriving this afternoon',
        reportedBy: hkStaff._id,
      },
      {
        hotelId: hotel._id,
        roomId: rooms['302']._id,
        issue: 'ac',
        title: 'HVAC Thermostat Calibration',
        description: '[DEMO] Smart thermostat displays 2°C offset from room sensor.',
        priority: 'high',
        assignedStaff: maintStaff._id,
        status: 'assigned',
        reportedBy: frontDesk._id,
      },
      {
        hotelId: hotel._id,
        roomId: rooms['501']._id,
        issue: 'electrical',
        title: 'Balcony Sconce Dimmer Flicker',
        description: '[DEMO] Outdoor dimmer switch needs inspection prior to weekend check-in.',
        priority: 'medium',
        assignedStaff: null,
        status: 'reported',
        reportedBy: hkManager._id,
      },
      {
        hotelId: hotel._id,
        roomId: rooms['201']._id,
        issue: 'other',
        title: 'Window Latch Lubrication',
        description: '[DEMO] Balcony latch stiff when locking.',
        priority: 'low',
        assignedStaff: maintStaff._id,
        status: 'resolved',
        resolvedAt: dayAtOffset(-1, 16, 15),
        reportedBy: hkStaff._id,
      },
    ]);
  }

  // 11. Notifications (Idempotent check)
  const existingNotifCount = await Notification.countDocuments({ hotelId: hotel._id });
  if (existingNotifCount === 0) {
    await Notification.insertMany([
      {
        hotelId: hotel._id,
        recipientId: usersByEmail['carlos.mendez@guest.demo']._id,
        type: 'reservation',
        title: 'Upcoming Check-In Today',
        message: 'Your stay DEMO-RES-1005 at HotelEase Grand Palace (Deluxe Room 203) opens for check-in at 14:00.',
        isRead: false,
      },
      {
        hotelId: hotel._id,
        recipientId: usersByEmail['alex.morgan@guest.demo']._id,
        type: 'reservation',
        title: 'Booking Confirmed',
        message: 'Upcoming reservation DEMO-RES-1006 (Family Room) is confirmed.',
        isRead: false,
      },
      {
        hotelId: hotel._id,
        recipientId: usersByEmail['priya.nair@guest.demo']._id,
        type: 'payment',
        title: 'Deposit Received',
        message: 'Advance UPI payment of USD 200.00 applied to your folio.',
        isRead: false,
      },
      {
        hotelId: hotel._id,
        recipientId: usersByEmail['priya.nair@guest.demo']._id,
        type: 'system',
        title: 'Service Request Submitted',
        message: 'Express Laundry & Pressing (x1) has been added to your folio and queued for housekeeping.',
        isRead: false,
      },
      {
        hotelId: hotel._id,
        type: 'housekeeping',
        title: 'Turnover Priority: Room 102 & 502',
        message: 'Room 102 checkout cleaning and Room 502 deep clean are active on today’s board.',
        isRead: false,
      },
      {
        hotelId: hotel._id,
        type: 'maintenance',
        title: 'Critical Maintenance Block: Room 103',
        message: 'Room 103 is locked out of inventory due to critical plumbing valve replacement.',
        isRead: false,
      },
    ]);
  }

  // 12. Baseline Audit Log Trail (Idempotent check)
  const existingHotelAudit = await AuditLog.findOne({ hotelId: hotel._id, action: 'HOTEL_CREATED' });
  if (!existingHotelAudit) {
    await AuditLog.insertMany([
      {
        hotelId: hotel._id,
        actor: owner._id,
        actorRole: owner.role,
        action: 'HOTEL_CREATED',
        entity: 'Hotel',
        entityId: String(hotel._id),
        changes: { hotelName: hotel.hotelName, starRating: hotel.starRating },
      },
      {
        hotelId: hotel._id,
        actor: frontDesk._id,
        actorRole: frontDesk.role,
        action: 'GUEST_CHECKED_IN',
        entity: 'Stay',
        entityId: String(priyaRes._id),
        changes: { reservationNumber: 'DEMO-RES-1003', roomNumber: '202', depositAmount: 200 },
      },
      {
        hotelId: hotel._id,
        actor: frontDesk._id,
        actorRole: frontDesk.role,
        action: 'PAYMENT_RECORDED',
        entity: 'Payment',
        entityId: 'DEMO-UPI-8001',
        changes: { amount: 200, method: 'upi' },
      },
    ]);
  }

  return {
    database: mongoose.connection.name,
    hotel: { id: String(hotel._id), name: hotel.hotelName, slug: hotel.slug },
    password: DEMO_PASSWORD,
    accountsCount: DEMO_ACCOUNTS.length,
  };
};

export const verifyDemoData = async () => {
  const demoUri = assertSafeDemoEnvironment();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(demoUri, { serverSelectionTimeoutMS: 5000 });
  }

  const hotel = await Hotel.findOne({ slug: DEMO_HOTEL_SLUG }).lean();
  if (!hotel) throw new Error('Demo hotel HotelEase Grand Palace not found. Run npm run seed:demo first.');

  const [
    users,
    roomTypes,
    rooms,
    guests,
    reservations,
    stays,
    hkTasks,
    maintTickets,
    services,
    serviceRequests,
    invoices,
    payments,
    notifications,
    auditLogs,
  ] = await Promise.all([
    User.find({ $or: [{ hotelId: hotel._id }, { role: 'customer', email: /@guest\.demo$/ }] }).lean(),
    RoomType.find({ hotelId: hotel._id }).lean(),
    Room.find({ hotelId: hotel._id, isArchived: false }).lean(),
    Guest.find({ hotelId: hotel._id }).lean(),
    Reservation.find({ hotelId: hotel._id }).lean(),
    Stay.find({ hotelId: hotel._id }).lean(),
    HousekeepingTask.find({ hotelId: hotel._id }).lean(),
    MaintenanceRequest.find({ hotelId: hotel._id }).lean(),
    Service.find({ hotelId: hotel._id }).lean(),
    ServiceRequest.find({ hotelId: hotel._id }).lean(),
    Invoice.find({ hotelId: hotel._id }).lean(),
    Payment.find({ hotelId: hotel._id }).lean(),
    Notification.find({ hotelId: hotel._id }).lean(),
    AuditLog.find({ hotelId: hotel._id }).lean(),
  ]);

  // 1. Check unique room numbers & critical maintenance room block
  const roomNumSet = new Set(rooms.map((r) => r.roomNumber));
  if (roomNumSet.size !== rooms.length) throw new Error('Duplicate room numbers detected');
  const room103 = rooms.find((r) => r.roomNumber === '103');
  if (!room103 || room103.maintenanceStatus !== 'critical' || room103.status !== 'maintenance') {
    throw new Error('Room 103 must be locked in critical maintenance status');
  }

  // 2. Check no overlapping active bookings on same roomId & no booking on Room 103
  const activeRes = reservations.filter((r) => ['pending', 'confirmed', 'checked_in'].includes(r.reservationStatus));
  for (const r of activeRes) {
    if (r.roomId && String(r.roomId) === String(room103._id)) {
      throw new Error(`Active reservation ${r.reservationNumber} is assigned to critical maintenance Room 103`);
    }
  }
  for (let i = 0; i < activeRes.length; i++) {
    for (let j = i + 1; j < activeRes.length; j++) {
      const a = activeRes[i];
      const b = activeRes[j];
      if (a.roomId && b.roomId && String(a.roomId) === String(b.roomId)) {
        if (new Date(a.checkInDate) < new Date(b.checkOutDate) && new Date(a.checkOutDate) > new Date(b.checkInDate)) {
          throw new Error(`Overlapping reservation dates on room ${a.roomId}: ${a.reservationNumber} & ${b.reservationNumber}`);
        }
      }
    }
  }

  // 3. Check invoice arithmetic integrity
  for (const inv of invoices) {
    const expectedTotal = Number((Math.max(0, inv.subtotal - inv.discount) + inv.tax).toFixed(2));
    if (Math.abs(expectedTotal - inv.totalAmount) > 0.02) {
      throw new Error(`Invoice ${inv.invoiceNumber} total mismatch: expected ${expectedTotal}, got ${inv.totalAmount}`);
    }
    const expectedBalance = Number(Math.max(0, inv.totalAmount - inv.amountPaid).toFixed(2));
    if (Math.abs(expectedBalance - inv.balanceDue) > 0.02) {
      throw new Error(`Invoice ${inv.invoiceNumber} balanceDue mismatch: expected ${expectedBalance}, got ${inv.balanceDue}`);
    }
  }

  // 4. Verify live dashboard services (Admin, Front Desk, Customer)
  const owner = users.find((u) => u.role === 'hotel_owner');
  const priyaUser = users.find((u) => u.email === 'priya.nair@guest.demo');
  const [adminDash, analytics, customerDash] = await Promise.all([
    getDashboardReport(owner),
    getComprehensiveAnalytics(owner, { preset: 'month' }),
    getCustomerDashboard(priyaUser),
  ]);

  return {
    database: mongoose.connection.name,
    hotel: hotel.hotelName,
    counts: {
      users: users.length,
      roomTypes: roomTypes.length,
      rooms: rooms.length,
      guests: guests.length,
      reservations: reservations.length,
      stays: stays.length,
      housekeepingTasks: hkTasks.length,
      maintenanceRequests: maintTickets.length,
      services: services.length,
      serviceRequests: serviceRequests.length,
      invoices: invoices.length,
      payments: payments.length,
      notifications: notifications.length,
      auditLogs: auditLogs.length,
    },
    dashboards: {
      adminKpis: adminDash.kpis,
      analyticsSummary: analytics.summary,
      customerPriyaStats: customerDash.stats,
    },
    integrity: 'ALL CHECKS PASSED',
  };
};

// CLI runner when executed directly
const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const args = new Set(process.argv.slice(2));
  try {
    if (args.has('--reset')) {
      const res = await resetDemoDatabase();
      console.log('DEMO DATABASE RESET:', JSON.stringify(res));
      const seeded = await runDemoSeed();
      console.log('DEMO SEED COMPLETED:', JSON.stringify(seeded));
      const verified = await verifyDemoData();
      console.log('DEMO VERIFICATION:', JSON.stringify(verified, null, 2));
    } else if (args.has('--verify')) {
      const verified = await verifyDemoData();
      console.log('DEMO VERIFICATION:', JSON.stringify(verified, null, 2));
    } else {
      const seeded = await runDemoSeed();
      console.log('DEMO SEED COMPLETED:', JSON.stringify(seeded));
      const verified = await verifyDemoData();
      console.log('DEMO VERIFICATION:', JSON.stringify(verified, null, 2));
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('DEMO SEED ERROR:', err.message);
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    process.exit(1);
  }
}
