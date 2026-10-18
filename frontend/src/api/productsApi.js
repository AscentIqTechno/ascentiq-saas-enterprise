import api, { unwrap } from './client.js';

export const productsApi = {
  list: (params = {}) => unwrap(api.get('/products', { params })),
  categories: () => unwrap(api.get('/products/categories')),
  get: (slug) => unwrap(api.get(`/products/${slug}`)),

  adminList: () => unwrap(api.get('/products/admin/all')),
  adminCreate: (payload) => unwrap(api.post('/products/admin', payload)),
  adminUpdate: (slug, payload) => unwrap(api.patch(`/products/admin/${slug}`, payload)),
  adminDelete: (slug) => unwrap(api.delete(`/products/admin/${slug}`)),

  adminCategoryList: () => unwrap(api.get('/products/admin/categories')),
  adminCategoryCreate: (payload) => unwrap(api.post('/products/admin/categories', payload)),
  adminCategoryUpdate: (slug, payload) => unwrap(api.patch(`/products/admin/categories/${slug}`, payload)),
  adminCategoryDelete: (slug) => unwrap(api.delete(`/products/admin/categories/${slug}`)),
};
