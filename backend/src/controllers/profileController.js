import { ApiError, asyncHandler, sendResponse } from '../utils/responseHandler.js';
import { getUserProfile, updateUserAvatar, updateUserProfile } from '../services/userService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await getUserProfile(req.user._id);
  return sendResponse(res, 200, profile, 'Profile fetched');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await updateUserProfile(req.user._id, req.body);
  return sendResponse(res, 200, profile, 'Profile updated successfully');
});

export const updateAvatar = asyncHandler(async (req, res) => {
  let avatarUrl = req.body.avatar;
  if (req.file) {
    avatarUrl = `/uploads/${req.file.filename}`;
  }
  if (avatarUrl === undefined) {
    throw new ApiError(400, 'Please provide an avatar image file or URL');
  }
  const profile = await updateUserAvatar(req.user._id, avatarUrl);
  return sendResponse(res, 200, profile, 'Profile avatar updated');
});
