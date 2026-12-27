import apiClient from '../../../core/api/client';
import ENDPOINTS from '../../../core/api/endpoints';

export const chatApi = {
  getMessages: (bookingId, since) =>
    apiClient.get(ENDPOINTS.BOOKING_MESSAGES(bookingId), {
      params: since ? { since } : undefined,
    }),

  sendMessage: (bookingId, text) =>
    apiClient.post(ENDPOINTS.BOOKING_MESSAGES(bookingId), { text }),
};

export default chatApi;
