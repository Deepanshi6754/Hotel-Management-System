import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  cancelCustomerBooking,
  createCustomerBooking,
  getBrowseRoomDetails,
  getCustomerActiveStay,
  getCustomerBookingById,
  getCustomerDashboard,
  getCustomerInvoiceById,
  listBrowseRooms,
  listCustomerBookings,
  listCustomerInvoices,
  listCustomerNotifications,
  listCustomerPayments,
  listCustomerServicesAndRequests,
  listPublicHotels,
  makeCustomerPayment,
  markAllCustomerNotificationsRead,
  markCustomerNotificationRead,
  searchCustomerAvailability,
  submitCustomerServiceRequest,
} from '../services/customerService.js';

export const customerController = {
  dashboard: asyncHandler(async (req, res) => {
    const data = await getCustomerDashboard(req.user);
    return sendResponse(res, 200, data, 'Customer dashboard loaded');
  }),

  hotels: asyncHandler(async (req, res) => {
    const data = await listPublicHotels(req.query);
    return sendResponse(res, 200, data, 'Hotels fetched');
  }),

  rooms: asyncHandler(async (req, res) => {
    const { items, meta } = await listBrowseRooms(req.query);
    return sendResponse(res, 200, items, 'Rooms fetched', meta);
  }),

  roomDetails: asyncHandler(async (req, res) => {
    const data = await getBrowseRoomDetails(req.params.roomTypeId);
    return sendResponse(res, 200, data, 'Room details fetched');
  }),

  availability: asyncHandler(async (req, res) => {
    const data = await searchCustomerAvailability(req.query);
    return sendResponse(res, 200, data, 'Availability checked');
  }),

  listBookings: asyncHandler(async (req, res) => {
    const { items, meta } = await listCustomerBookings(req.user, req.query);
    return sendResponse(res, 200, items, 'Bookings fetched', meta);
  }),

  createBooking: asyncHandler(async (req, res) => {
    const data = await createCustomerBooking(req.user, req.body);
    return sendResponse(res, 201, data, 'Reservation confirmed');
  }),

  getBookingById: asyncHandler(async (req, res) => {
    const data = await getCustomerBookingById(req.user, req.params.id);
    return sendResponse(res, 200, data, 'Booking details fetched');
  }),

  cancelBooking: asyncHandler(async (req, res) => {
    const data = await cancelCustomerBooking(req.user, req.params.id, req.body?.reason);
    return sendResponse(res, 200, data, 'Booking cancelled');
  }),

  activeStay: asyncHandler(async (req, res) => {
    const data = await getCustomerActiveStay(req.user);
    return sendResponse(res, 200, data, 'Active stay fetched');
  }),

  listServices: asyncHandler(async (req, res) => {
    const data = await listCustomerServicesAndRequests(req.user, req.query);
    return sendResponse(res, 200, data, 'Hotel services fetched');
  }),

  requestService: asyncHandler(async (req, res) => {
    const data = await submitCustomerServiceRequest(req.user, req.body);
    return sendResponse(res, 201, data, 'Service request submitted');
  }),

  listInvoices: asyncHandler(async (req, res) => {
    const { items, meta } = await listCustomerInvoices(req.user, req.query);
    return sendResponse(res, 200, items, 'Invoices fetched', meta);
  }),

  getInvoiceById: asyncHandler(async (req, res) => {
    const data = await getCustomerInvoiceById(req.user, req.params.id);
    return sendResponse(res, 200, data, 'Invoice fetched');
  }),

  listPayments: asyncHandler(async (req, res) => {
    const { items, meta } = await listCustomerPayments(req.user, req.query);
    return sendResponse(res, 200, items, 'Payments fetched', meta);
  }),

  recordPayment: asyncHandler(async (req, res) => {
    const data = await makeCustomerPayment(req.user, req.body);
    return sendResponse(res, 201, data, 'Payment recorded successfully');
  }),

  listNotifications: asyncHandler(async (req, res) => {
    const { items, meta } = await listCustomerNotifications(req.user, req.query);
    return sendResponse(res, 200, items, 'Notifications fetched', meta);
  }),

  markNotificationRead: asyncHandler(async (req, res) => {
    const data = await markCustomerNotificationRead(req.user, req.params.id);
    return sendResponse(res, 200, data, 'Notification marked read');
  }),

  markAllNotificationsRead: asyncHandler(async (req, res) => {
    const data = await markAllCustomerNotificationsRead(req.user);
    return sendResponse(res, 200, data, 'All notifications marked read');
  }),
};
