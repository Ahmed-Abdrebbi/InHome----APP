import apiClient from "../../../core/api/client";
import ENDPOINTS from "../../../core/api/endpoints";

export const authApi = {
  login: ({ phone, password }) =>
    apiClient.post(ENDPOINTS.AUTH_LOGIN, { phone, password }),

  register: ({ fullName, phone, password, role = "CLIENT" }) =>
    apiClient.post(ENDPOINTS.AUTH_REGISTER, {
      fullName,
      phone,
      password,
      role,
    }),

  getMe: () => apiClient.get(ENDPOINTS.AUTH_ME),
};

export default authApi;
