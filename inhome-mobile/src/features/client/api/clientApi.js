import apiClient from "../../../core/api/client";
import ENDPOINTS from "../../../core/api/endpoints";

export const clientApi = {
  getNearbyProviders: ({ lat, lng, category, radiusKm = 15 }) =>
    apiClient.get(ENDPOINTS.PROVIDERS_NEARBY, {
      params: { lat, lng, category, radiusKm },
    }),

  createBooking: (payload) => apiClient.post(ENDPOINTS.BOOKINGS, payload),
  getMyBookings: () => apiClient.get(ENDPOINTS.BOOKINGS_MINE),
  getBookingById: (id) => apiClient.get(ENDPOINTS.BOOKING_BY_ID(id)),
  cancelBooking: (id, reason) =>
    apiClient.patch(ENDPOINTS.BOOKING_CANCEL(id), { reason }),

  getOffers: (bookingId) => apiClient.get(ENDPOINTS.BOOKING_OFFERS(bookingId)),
  acceptOffer: (offerId) => apiClient.post(ENDPOINTS.OFFER_ACCEPT(offerId)),

  getWorkerLocation: (bookingId) =>
    apiClient.get(ENDPOINTS.BOOKING_LOCATION(bookingId)),

  submitRating: ({ bookingId, rating, comment }) =>
    apiClient.post(ENDPOINTS.RATINGS, { bookingId, rating, comment }),
};

export default clientApi;
