// Safe utilities — never crash on undefined/null

export const safeArray = (val) => (Array.isArray(val) ? val : []);

export const safeObject = (val) => (val && typeof val === 'object' ? val : {});

export const safeString = (val, fallback = '') =>
  typeof val === 'string' && val.length > 0 ? val : fallback;

export const safeNumber = (val, fallback = 0) =>
  Number.isFinite(Number(val)) ? Number(val) : fallback;

export const safeMap = (arr, fn) => safeArray(arr).map(fn);

export const formatPrice = (paise, currency = 'INR') => {
  const n = safeNumber(paise) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(n);
};

export const capitalize = (s = '') =>
  String(s).charAt(0).toUpperCase() + String(s).slice(1);
