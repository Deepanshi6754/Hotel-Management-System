import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  cancelReservation,
  checkAvailability,
  createReservation,
  getReservationById,
  getReservationCalendar,
  listReservations,
  updateReservation,
} from '../services/reservationService.js';

export const reservationController = {
  availability: asyncHandler(async (req, res) => {
    const data = await checkAvailability(req.user, req.query);
    return sendResponse(res, 200, data, 'Availability calculated');
  }),
  calendar: asyncHandler(async (req, res) => {
    const data = await getReservationCalendar(req.user, req.query);
    return sendResponse(res, 200, data, 'Reservation calendar fetched');
  }),
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listReservations(req.user, req.query);
    return sendResponse(res, 200, items, 'Reservations fetched', meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const resDoc = await getReservationById(req.user, req.params.id);
    return sendResponse(res, 200, resDoc, 'Reservation fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const resDoc = await createReservation(req.user, req.body);
    return sendResponse(res, 201, resDoc, 'Reservation created');
  }),
  update: asyncHandler(async (req, res) => {
    const resDoc = await updateReservation(req.user, req.params.id, req.body);
    return sendResponse(res, 200, resDoc, 'Reservation updated');
  }),
  cancel: asyncHandler(async (req, res) => {
    const resDoc = await cancelReservation(req.user, req.params.id, req.body?.reason);
    return sendResponse(res, 200, resDoc, 'Reservation cancelled');
  }),
};
