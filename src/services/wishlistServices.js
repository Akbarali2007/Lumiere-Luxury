import api from './api.js';

function normalizeWishlistError(error, fallbackMessage) {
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

export async function fetchCurrentWishlistUser() {
  try {
    const response = await api.get('/auth/me', {
      withCredentials: true,
      skipErrorLog: true,
    });
    const body = response?.data ?? response;
    return body?.user ?? body?.data?.user ?? body?.data ?? body ?? null;
  } catch (error) {
    throw normalizeWishlistError(error, 'Failed to verify current user session.');
  }
}

export async function fetchUserWishlist(userId) {
  try {
    const response = await api.get(`/wishlist/${userId}`, {
      withCredentials: true,
      skipErrorLog: true,
    });
    return response?.data ?? response;
  } catch (error) {
    throw normalizeWishlistError(error, 'Failed to load wishlist.');
  }
}

export async function removeWishlistItem({ userId, productId }) {
  try {
    const response = await api.post(
      '/wishlist/remove',
      { userId, productId },
      { withCredentials: true }
    );
    return response?.data ?? response;
  } catch (error) {
    throw normalizeWishlistError(error, 'Failed to remove item from wishlist.');
  }
}

export async function moveWishlistItemToCart({
  userId,
  productId,
  quantity = 1,
}) {
  try {
    const cartResponse = await api.post(
      '/cart/add',
      { userId, productId, quantity },
      { withCredentials: true }
    );

    await api.post(
      '/wishlist/remove',
      { userId, productId },
      { withCredentials: true }
    );

    return cartResponse?.data ?? cartResponse;
  } catch (error) {
    throw normalizeWishlistError(error, 'Failed to move item to bag.');
  }
}