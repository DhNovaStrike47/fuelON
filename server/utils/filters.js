// Builds a query that keeps each organisation's data separate
export function buildFilter(req, userField) {
  const { orgId, status, userId, from, to } = req.query;
  const filter = {};

  if (req.user.role !== 'platform_admin') filter.orgId = req.user.orgId;
  else if (orgId) filter.orgId = orgId;

  if (status) filter.status = status;
  if (userId) filter[userField] = userId;

  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(`${from}T00:00:00+05:30`);
    if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999+05:30`);
  }
  return filter;
}