import api from './api.js';

function normalizeApiError(error, fallbackMessage) {
  const status = error?.response?.status ?? error?.status ?? null;
  const payload = error?.response?.data ?? error?.data ?? null;
  const message =
    payload?.message ||
    error?.message ||
    (status ? `${fallbackMessage} (Status: ${status})` : fallbackMessage);

  const normalized = new Error(message);
  normalized.status = status;
  normalized.errors = payload?.errors || null;
  return normalized;
}

export async function fetchContactInfo() {
  try {
    const response = await api.get('/contact/info');
    return response?.data ?? response;
  } catch (error) {
    throw normalizeApiError(
      error,
      'Contact information could not be loaded from the server.'
    );
  }
}

export async function submitContactMessage(payload) {
  try {
    const response = await api.post('/contact', payload);
    return response?.data ?? response;
  } catch (error) {
    throw normalizeApiError(
      error,
      'Unable to send your message right now. Please try again.'
    );
  }
}