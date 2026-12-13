import api from './api';

export function normalizeProduct(raw) {
  if (!raw) return null;
  const images = Array.isArray(raw.images) && raw.images.length > 0 ? raw.images : [];
  const primaryImage = raw.image || images[0] || '/images/hero-campaign.jpg';
  const secondaryImage = raw.hoverImage || images[1] || '';

  return {
    ...raw,
    sku: raw.sku || (raw._id ? `AT-${raw._id.slice(-6).toUpperCase()}` : 'AT-000'),
    images,
    image: primaryImage,
    hoverImage: secondaryImage,
    tagline:
      raw.tagline ||
      (raw.description
        ? `${raw.description.slice(0, 96)}${raw.description.length > 96 ? '…' : ''}`
        : ''),
    rating: typeof raw.rating === 'number' ? raw.rating : null,
    reviewCount: typeof raw.reviewCount === 'number' ? raw.reviewCount : 0,
    specs: Array.isArray(raw.specs) ? raw.specs : [],
  };
}

export async function getProducts(params = {}) {
  const { data } = await api.get('/products', { params });
  return {
    ...data,
    products: Array.isArray(data.products) ? data.products.map(normalizeProduct) : [],
  };
}

export async function getAdminProducts(params = {}) {
  const { data } = await api.get('/products/admin', { params });
  return {
    ...data,
    products: Array.isArray(data.products) ? data.products.map(normalizeProduct) : [],
  };
}

export async function getProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return {
    ...data,
    product: normalizeProduct(data.product),
  };
}

export async function createProduct(payload) {
  const { data } = await api.post('/products', payload);
  return {
    ...data,
    product: normalizeProduct(data.product),
  };
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${id}`, payload);
  return {
    ...data,
    product: normalizeProduct(data.product),
  };
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return {
    ...data,
    product: normalizeProduct(data.product),
  };
}
