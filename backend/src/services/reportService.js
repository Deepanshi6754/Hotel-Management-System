import Room from '../models/Room.js';
import Reservation from '../models/Reservation.js';
import Payment from '../models/Payment.js';
import Invoice from '../models/Invoice.js';
import InvoiceItem from '../models/InvoiceItem.js';
import ServiceRequest from '../models/ServiceRequest.js';
import HousekeepingTask from '../models/HousekeepingTask.js';
import MaintenanceRequest from '../models/MaintenanceRequest.js';
import Guest from '../models/Guest.js';
import AuditLog from '../models/AuditLog.js';
import { ApiError } from '../utils/responseHandler.js';
import { resolveUserPermissions } from '../middleware/permissionMiddleware.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

const resolveDateBounds = ({ preset, startDate, endDate }) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  if (preset === 'today') return { start: startOfToday, end: endOfToday };
  if (preset === 'week') {
    const start = new Date(startOfToday);
    start.setDate(start.getDate() - 6);
    return { start, end: endOfToday };
  }
  if (preset === 'last_month') {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    return { start, end };
  }
  if (startDate || endDate) {
    return {
      start: startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1),
      end: endDate ? new Date(endDate) : endOfToday,
    };
  }
  // Default: this month
  return {
    start: new Date(now.getFullYear(), now.getMonth(), 1),
    end: endOfToday,
  };
};

export const getDashboardReport = async (actor) => {
  const hotelId = ensureHotelId(actor);
  const perms = resolveUserPermissions(actor);
  const canViewFinance =
    actor.role === 'super_admin' || perms.includes('payment.view') || perms.includes('reports.view');
  const canViewAudit = actor.role === 'super_admin' || perms.includes('audit.view');
  const canViewGuests = actor.role === 'super_admin' || perms.includes('guest.view');

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * 86400000);

  const [
    roomStatusAgg,
    todayArrivals,
    todayDepartures,
    pendingReservationsCount,
    activeReservationsCount,
    todayPaymentsAgg,
    activeCheckedInRatesAgg,
    recentReservations,
    revenueTrendAgg,
    totalGuestsCount,
    openServiceRequestsCount,
    totalRevenueAgg,
    monthlyRevenueAgg,
    pendingInvoicesAgg,
    recentPayments,
    recentAuditActivity,
  ] = await Promise.all([
    Room.aggregate([
      { $match: { hotelId, isArchived: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Reservation.find({
      hotelId,
      checkInDate: { $gte: startOfToday, $lte: endOfToday },
      reservationStatus: { $in: ['pending', 'confirmed', 'checked_in'] },
    })
      .populate('guestId', 'firstName lastName phone')
      .populate('roomTypeId', 'name')
      .populate('roomId', 'roomNumber')
      .sort('checkInDate')
      .lean(),
    Reservation.find({
      hotelId,
      checkOutDate: { $gte: startOfToday, $lte: endOfToday },
      reservationStatus: { $in: ['checked_in', 'checked_out'] },
    })
      .populate('guestId', 'firstName lastName phone')
      .populate('roomTypeId', 'name')
      .populate('roomId', 'roomNumber')
      .sort('checkOutDate')
      .lean(),
    Reservation.countDocuments({ hotelId, reservationStatus: 'pending' }),
    Reservation.countDocuments({ hotelId, reservationStatus: { $in: ['pending', 'confirmed', 'checked_in'] } }),
    canViewFinance
      ? Payment.aggregate([
          {
            $match: {
              hotelId,
              status: 'completed',
              paidAt: { $gte: startOfToday, $lte: endOfToday },
            },
          },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ])
      : Promise.resolve([]),
    Reservation.aggregate([
      { $match: { hotelId, reservationStatus: 'checked_in' } },
      { $group: { _id: null, avgRate: { $avg: '$rate' } } },
    ]),
    Reservation.find({ hotelId })
      .populate('guestId', 'firstName lastName')
      .populate('roomTypeId', 'name')
      .populate('roomId', 'roomNumber')
      .sort('-createdAt')
      .limit(8)
      .lean(),
    canViewFinance
      ? Payment.aggregate([
          {
            $match: {
              hotelId,
              status: 'completed',
              paidAt: { $gte: sevenDaysAgo, $lte: endOfToday },
            },
          },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } },
              revenue: { $sum: '$amount' },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ])
      : Promise.resolve([]),
    canViewGuests ? Guest.countDocuments({ hotelId, isArchived: false }) : Promise.resolve(0),
    canViewFinance || actor.role === 'front_desk'
      ? ServiceRequest.countDocuments({ hotelId, status: { $in: ['requested', 'confirmed', 'in_progress'] } })
      : Promise.resolve(0),
    canViewFinance
      ? Payment.aggregate([
          { $match: { hotelId, status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ])
      : Promise.resolve([]),
    canViewFinance
      ? Payment.aggregate([
          { $match: { hotelId, status: 'completed', paidAt: { $gte: startOfMonth, $lte: endOfToday } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ])
      : Promise.resolve([]),
    canViewFinance
      ? Invoice.aggregate([
          { $match: { hotelId, status: { $ne: 'cancelled' }, balanceDue: { $gt: 0 } } },
          { $group: { _id: null, total: { $sum: '$balanceDue' }, count: { $sum: 1 } } },
        ])
      : Promise.resolve([]),
    canViewFinance
      ? Payment.find({ hotelId })
          .populate('guestId', 'firstName lastName')
          .populate('invoiceId', 'invoiceNumber')
          .sort('-paidAt')
          .limit(6)
          .lean()
      : Promise.resolve([]),
    canViewAudit
      ? AuditLog.find({ hotelId })
          .populate('actor', 'name role')
          .sort('-createdAt')
          .limit(8)
          .lean()
      : Promise.resolve([]),
  ]);

  const statusMap = roomStatusAgg.reduce((acc, r) => {
    acc[r._id] = r.count;
    return acc;
  }, {});

  const totalRooms = Object.values(statusMap).reduce((s, v) => s + v, 0);
  const availableRooms = statusMap.available || 0;
  const occupiedRooms = statusMap.occupied || 0;
  const reservedRooms = statusMap.reserved || 0;
  const cleaningRequired = (statusMap.cleaning || 0) + (statusMap.dirty || 0);
  const maintenanceRooms = (statusMap.maintenance || 0) + (statusMap.out_of_service || 0);

  const occupancyRate = totalRooms > 0 ? Number(((occupiedRooms / totalRooms) * 100).toFixed(1)) : 0;
  const averageDailyRate = Number((activeCheckedInRatesAgg[0]?.avgRate || 0).toFixed(2));
  const todayRevenue = Number((todayPaymentsAgg[0]?.total || 0).toFixed(2));

  return {
    kpis: {
      totalRooms,
      availableRooms,
      occupiedRooms,
      reservedRooms,
      cleaningRequired,
      maintenanceRooms,
      todaysCheckIns: todayArrivals.length,
      todaysCheckOuts: todayDepartures.length,
      pendingReservations: pendingReservationsCount,
      activeReservations: activeReservationsCount,
      totalGuests: totalGuestsCount,
      openServiceRequests: openServiceRequestsCount,
      todayRevenue,
      monthlyRevenue: canViewFinance ? Number((monthlyRevenueAgg[0]?.total || 0).toFixed(2)) : undefined,
      totalRevenue: canViewFinance ? Number((totalRevenueAgg[0]?.total || 0).toFixed(2)) : undefined,
      pendingPayments: canViewFinance ? Number((pendingInvoicesAgg[0]?.total || 0).toFixed(2)) : undefined,
      pendingPaymentsCount: canViewFinance ? pendingInvoicesAgg[0]?.count || 0 : undefined,
      occupancyRate,
      averageDailyRate,
    },
    roomStatusOverview: statusMap,
    todaysArrivals: todayArrivals,
    todaysDepartures: todayDepartures,
    recentReservations,
    recentPayments,
    recentAuditActivity,
    revenueTrend: revenueTrendAgg.map((d) => ({ date: d._id, revenue: d.revenue, count: d.count })),
  };
};

export const getComprehensiveAnalytics = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { start, end } = resolveDateBounds(query);

  const [
    revenueByDay,
    paymentsByMethod,
    bookingsBySource,
    cancellations,
    totalReservations,
    roomPerformance,
    guestCount,
    housekeepingAgg,
    maintenanceAgg,
    itemSplitAgg,
    refundsAgg,
    pendingInvoicesAgg,
    staffActivityAgg,
  ] = await Promise.all([
    Payment.aggregate([
      { $match: { hotelId, status: 'completed', paidAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } },
          revenue: { $sum: '$amount' },
          transactions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Payment.aggregate([
      { $match: { hotelId, status: 'completed', paidAt: { $gte: start, $lte: end } } },
      { $group: { _id: '$method', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Reservation.aggregate([
      { $match: { hotelId, createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: '$bookingSource',
          bookings: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
    ]),
    Reservation.countDocuments({ hotelId, reservationStatus: 'cancelled', createdAt: { $gte: start, $lte: end } }),
    Reservation.countDocuments({ hotelId, createdAt: { $gte: start, $lte: end } }),
    Reservation.aggregate([
      { $match: { hotelId, reservationStatus: { $ne: 'cancelled' }, createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: '$roomTypeId',
          bookings: { $sum: 1 },
          nights: { $sum: '$nights' },
          revenue: { $sum: '$totalAmount' },
        },
      },
      {
        $lookup: {
          from: 'roomtypes',
          localField: '_id',
          foreignField: '_id',
          as: 'roomType',
        },
      },
      { $unwind: { path: '$roomType', preserveNullAndEmptyArrays: true } },
    ]),
    Guest.countDocuments({ hotelId, isArchived: false }),
    HousekeepingTask.aggregate([
      { $match: { hotelId, createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    MaintenanceRequest.aggregate([
      { $match: { hotelId, createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    InvoiceItem.aggregate([
      { $match: { hotelId, createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: { $cond: [{ $eq: ['$itemType', 'room_charge'] }, 'room', 'service'] },
          total: { $sum: '$totalPrice' },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { hotelId, status: 'refunded', updatedAt: { $gte: start, $lte: end } } },
      { $group: { _id: null, amount: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Invoice.aggregate([
      { $match: { hotelId, status: { $ne: 'cancelled' }, balanceDue: { $gt: 0 } } },
      { $group: { _id: null, amount: { $sum: '$balanceDue' }, count: { $sum: 1 } } },
    ]),
    AuditLog.aggregate([
      { $match: { hotelId, createdAt: { $gte: start, $lte: end }, actor: { $ne: null } } },
      { $group: { _id: '$actor', actions: { $sum: 1 }, lastActionAt: { $max: '$createdAt' } } },
      { $sort: { actions: -1 } },
      { $limit: 8 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
    ]),
  ]);

  const totalRevenue = Number(revenueByDay.reduce((s, d) => s + d.revenue, 0).toFixed(2));
  const cancellationRate =
    totalReservations > 0 ? Number(((cancellations / totalReservations) * 100).toFixed(1)) : 0;

  const itemSplitMap = Object.fromEntries(itemSplitAgg.map((i) => [i._id, Number((i.total || 0).toFixed(2))]));

  return {
    period: { start, end },
    summary: {
      totalRevenue,
      roomRevenue: itemSplitMap.room || 0,
      serviceRevenue: itemSplitMap.service || 0,
      refundedAmount: Number((refundsAgg[0]?.amount || 0).toFixed(2)),
      refundCount: refundsAgg[0]?.count || 0,
      pendingBalance: Number((pendingInvoicesAgg[0]?.amount || 0).toFixed(2)),
      pendingInvoicesCount: pendingInvoicesAgg[0]?.count || 0,
      totalReservations,
      cancellations,
      cancellationRate,
      totalGuests: guestCount,
    },
    revenueByDay: revenueByDay.map((d) => ({ date: d._id, revenue: d.revenue, transactions: d.transactions })),
    paymentsByMethod: paymentsByMethod.map((m) => ({ method: m._id, amount: m.amount, count: m.count })),
    bookingsBySource: bookingsBySource.map((b) => ({ source: b._id, bookings: b.bookings, revenue: b.revenue })),
    roomPerformance: roomPerformance.map((rp) => ({
      roomTypeId: rp._id,
      name: rp.roomType?.name || 'Room Type',
      bookings: rp.bookings,
      nights: rp.nights,
      revenue: rp.revenue,
    })),
    housekeepingPerformance: housekeepingAgg.map((h) => ({ status: h._id, count: h.count })),
    maintenanceSummary: maintenanceAgg.map((m) => ({ status: m._id, count: m.count })),
    staffActivity: staffActivityAgg.map((s) => ({
      userId: s._id,
      name: s.user?.name || 'Staff Member',
      role: s.user?.role || '',
      actions: s.actions,
      lastActionAt: s.lastActionAt,
    })),
  };
};
