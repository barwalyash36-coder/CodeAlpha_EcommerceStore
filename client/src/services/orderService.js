import api from './api';

export async function createOrder(payload, idempotencyKey) {
  const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
  const { data } = await api.post('/orders', payload, { headers });
  return data;
}

export async function getMyOrders(params = {}) {
  const { data } = await api.get('/orders/my-orders', { params });
  return data;
}

export async function getOrderById(id) {
  const { data } = await api.get(`/orders/${id}`);
  return data;
}

export async function cancelOrder(id) {
  const { data } = await api.put(`/orders/${id}/cancel`);
  return data;
}

export async function getAllOrders(params = {}) {
  const { data } = await api.get('/orders', { params });
  return data;
}

export async function updateOrderStatus(id, payload) {
  const { data } = await api.put(`/orders/${id}/status`, payload);
  return data;
}
