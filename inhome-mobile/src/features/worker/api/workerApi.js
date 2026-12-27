import apiClient from '../../../core/api/client';
import ENDPOINTS from '../../../core/api/endpoints';

export const workerApi = {
  getProfile: () => apiClient.get(ENDPOINTS.WORKER_ME),
  updateProfile: (updates) => apiClient.patch(ENDPOINTS.WORKER_ME, updates),
  updateAvailability: (isOnline) =>
    apiClient.patch(ENDPOINTS.WORKER_AVAILABILITY, { isOnline }),
  getEarnings: () => apiClient.get(ENDPOINTS.WORKER_EARNINGS),
  getCommissions: () => apiClient.get(ENDPOINTS.WORKER_COMMISSIONS),
  getVerification: () => apiClient.get(ENDPOINTS.WORKER_VERIFICATION),
  submitVerification: (formData) =>
    apiClient.post(ENDPOINTS.WORKER_VERIFICATION, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getNearbyBookings: (params = {}) =>
    apiClient.get(ENDPOINTS.BOOKINGS_NEARBY, { params }),
  sendOffer: (bookingId, { price, etaMinutes, message }) =>
    apiClient.post(ENDPOINTS.BOOKING_OFFERS(bookingId), {
      price,
      etaMinutes,
      message,
    }),
  updateJobStatus: (bookingId, status) =>
    apiClient.patch(ENDPOINTS.BOOKING_STATUS(bookingId), { status }),
  sendLocation: (bookingId, { latitude, longitude }) =>
    apiClient.post(ENDPOINTS.BOOKING_LOCATION(bookingId), {
      latitude,
      longitude,
    }),
};

export default workerApi;
