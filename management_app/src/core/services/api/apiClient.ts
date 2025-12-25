import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';
import { API_CONFIG, STORAGE_KEYS } from '@config/constants';
import { storage } from '@utils/storage';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // MMKV storage is synchronous, so no need for async
    const token = storage.getString(STORAGE_KEYS.ACCESS_TOKEN);

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor for handling errors and token refresh
apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle 401 Unauthorized - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // MMKV storage is synchronous
        const refreshToken = storage.getString(STORAGE_KEYS.REFRESH_TOKEN);

        if (refreshToken) {
          // Try to refresh the token - backend uses /auth/refresh-token
          const response = await axios.post(
            `${API_CONFIG.BASE_URL}/auth/refresh-token`,
            {
              refreshToken,
            },
          );

          const { accessToken, refreshToken: newRefreshToken } =
            response.data.data;

          // Save new tokens (MMKV is synchronous)
          storage.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
          storage.set(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);

          // Retry the original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }

          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        storage.delete(STORAGE_KEYS.ACCESS_TOKEN);
        storage.delete(STORAGE_KEYS.REFRESH_TOKEN);
        storage.delete(STORAGE_KEYS.USER);

        // You might want to trigger a global event here to redirect to login
        // EventEmitter.emit('AUTH_EXPIRED');
      }
    }

    return Promise.reject(error);
  },
);

// API Helper functions
export const api = {
  get: <T>(url: string, params?: Record<string, unknown>) =>
    apiClient.get<T>(url, { params }),

  post: <T>(url: string, data?: unknown) => apiClient.post<T>(url, data),

  put: <T>(url: string, data?: unknown) => apiClient.put<T>(url, data),

  patch: <T>(url: string, data?: unknown) => apiClient.patch<T>(url, data),

  delete: <T>(url: string) => apiClient.delete<T>(url),

  upload: <T>(url: string, formData: FormData) =>
    apiClient.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
};

export default apiClient;
