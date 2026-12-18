export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const sendResponse = (res, statusCode, data = null, message = 'Success', meta = null) => {
  const payload = { success: statusCode < 400, message, data };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
};

export const buildCrudController = (Model, resourceName, options = {}) => {
  const { populate = '', defaultSort = '-createdAt', searchFields = [] } = options;

  return {
    list: asyncHandler(async (req, res) => {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
      const skip = (page - 1) * limit;

      const filter = {};
      if (req.query.hotelId) filter.hotelId = req.query.hotelId;
      if (req.query.status) filter.status = req.query.status;
      if (req.query.search && searchFields.length) {
        const regex = new RegExp(req.query.search, 'i');
        filter.$or = searchFields.map((field) => ({ [field]: regex }));
      }

      let query = Model.find(filter).sort(req.query.sort || defaultSort).skip(skip).limit(limit);
      if (populate) query = query.populate(populate);

      const [items, total] = await Promise.all([query, Model.countDocuments(filter)]);
      return sendResponse(res, 200, items, `${resourceName} list fetched`, {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      });
    }),

    getById: asyncHandler(async (req, res) => {
      let query = Model.findById(req.params.id);
      if (populate) query = query.populate(populate);
      const item = await query;
      if (!item) throw new ApiError(404, `${resourceName} not found`);
      return sendResponse(res, 200, item, `${resourceName} fetched`);
    }),

    create: asyncHandler(async (req, res) => {
      const created = await Model.create(req.body);
      return sendResponse(res, 201, created, `${resourceName} created`);
    }),

    update: asyncHandler(async (req, res) => {
      const updated = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!updated) throw new ApiError(404, `${resourceName} not found`);
      return sendResponse(res, 200, updated, `${resourceName} updated`);
    }),

    remove: asyncHandler(async (req, res) => {
      const deleted = await Model.findByIdAndDelete(req.params.id);
      if (!deleted) throw new ApiError(404, `${resourceName} not found`);
      return sendResponse(res, 200, null, `${resourceName} deleted`);
    }),
  };
};
