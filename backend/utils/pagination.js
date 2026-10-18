export const getPagination = (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const getSort = (sortStr, defaultSort = { createdAt: -1 }) => {
  if (!sortStr) return defaultSort;
  const sort = {};
  String(sortStr).split(',').filter(Boolean).forEach((f) => {
    if (f.startsWith('-')) sort[f.slice(1)] = -1;
    else sort[f] = 1;
  });
  return Object.keys(sort).length ? sort : defaultSort;
};
