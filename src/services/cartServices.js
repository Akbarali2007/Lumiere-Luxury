import api from './api.js';

function normalizeCartError(error, fallbackMessage) {
  const status = error?.response?.status ?? error?.status ?? null;
  const payload = error?.response?.data ?? error?.data ?? null;
  const message =
    payload?.message ||
    error?.message ||
    (status ? `${fallbackMessage} (Status: ${status})` : fallbackMessage);

  const normalized = new Error(message);
  normalized.status = status;
  return normalized;
}

export async function fetchCurrentUser() {
  try {
    const response = await api.get('/auth/me', {
      withCredentials: true,
      skipErrorLog: true,
    });
    const body = response?.data ?? response;
    return body?.user ?? body?.data?.user ?? body?.data ?? body ?? null;
  } catch (error) {
    throw normalizeCartError(error, 'Failed to verify current user session.');
  }
}

export async function fetchUserCart(userId) {
  try {
    const response = await api.get(`/cart/${userId}`, {
      withCredentials: true,
      skipErrorLog: true,
    });
    return response?.data ?? response;
  } catch (error) {
    throw normalizeCartError(error, 'Failed to load shopping cart.');
  }
}

export async function addItemToCart({ userId, productId, quantity = 1 }) {
  try {
    const response = await api.post(
      '/cart/add',
      { userId, productId, quantity },
      { withCredentials: true }
    );
    return response?.data ?? response;
  } catch (error) {
    throw normalizeCartError(error, 'Failed to add item to cart.');
  }
}

export async function updateCartItemQuantity({ userId, productId, quantity }) {
  try {
    const response = await api.post(
      '/cart/update',
      { userId, productId, quantity },
      { withCredentials: true }
    );
    return response?.data ?? response;
  } catch (error) {
    throw normalizeCartError(error, 'Failed to update item quantity.');
  }
}

export async function removeCartItem({ userId, productId }) {
  try {
    const response = await api.post(
      '/cart/remove',
      { userId, productId },
      { withCredentials: true }
    );
    return response?.data ?? response;
  } catch (error) {
    throw normalizeCartError(error, 'Failed to remove item from cart.');
  }
}