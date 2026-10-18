export const toSlug = (str = '') =>
  String(str)
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export const uniqueSlug = async (base, checker) => {
  let slug = toSlug(base) || 'item';
  if (!(await checker(slug))) return slug;

  for (let i = 0; i < 5; i++) {
    const c = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    if (!(await checker(c))) return c;
  }
  return `${slug}-${Date.now().toString(36)}`;
};
