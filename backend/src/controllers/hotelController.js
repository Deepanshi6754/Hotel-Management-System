import { ApiError, asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  createAdditionalHotel,
  getCurrentHotel,
  listAccessibleHotels,
  switchActiveHotel,
  updateCurrentHotel,
  updateHotelLogo,
} from '../services/hotelService.js';

export const hotelController = {
  getCurrent: asyncHandler(async (req, res) => {
    const hotel = await getCurrentHotel(req.user);
    return sendResponse(res, 200, hotel, 'Current hotel fetched');
  }),

  list: asyncHandler(async (req, res) => {
    const hotels = await listAccessibleHotels(req.user);
    return sendResponse(res, 200, hotels, 'Hotels fetched');
  }),

  create: asyncHandler(async (req, res) => {
    const hotel = await createAdditionalHotel(req.user, req.body);
    return sendResponse(res, 201, hotel, 'Hotel property created');
  }),

  switchHotel: asyncHandler(async (req, res) => {
    const data = await switchActiveHotel(req.user, req.params.hotelId);
    return sendResponse(res, 200, data, `Switched active property to ${data.hotel.hotelName}`);
  }),

  updateCurrent: asyncHandler(async (req, res) => {
    const updated = await updateCurrentHotel(req.user, req.body);
    return sendResponse(res, 200, updated, 'Hotel profile updated');
  }),

  updateLogo: asyncHandler(async (req, res) => {
    let logoUrl = req.body.logo;
    if (req.file) {
      logoUrl = `/uploads/${req.file.filename}`;
    }
    if (logoUrl === undefined) {
      throw new ApiError(400, 'Please provide a logo file or URL');
    }
    const updated = await updateHotelLogo(req.user, logoUrl);
    return sendResponse(res, 200, updated, 'Hotel logo updated');
  }),
};
