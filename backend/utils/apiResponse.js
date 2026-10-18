export const ok = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

export const created = (res, data = null, message = 'Created') =>
  ok(res, data, message, 201);

export const noContent = (res, message = 'No content') =>
  res.status(204).json({ success: true, message, data: null });

export const fail = (res, message = 'Error', status = 400, errors = null) =>
  res.status(status).json({ success: false, message, errors });

export const paginated = (res, items, { page = 1, limit = 20, total = 0 } = {}, message = 'OK') =>
  res.status(200).json({
    success: true,
    message,
    data: items,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: Number(total),
      pages: Math.ceil(total / limit) || 1,
    },
  });
