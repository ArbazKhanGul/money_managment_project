import { api } from './apiClient';
import type {
  ApiResponse,
  AuthTokens,
  User,
  LoginRequest,
  RegisterRequest,
  GoogleAuthRequest,
} from '@app-types/api.types';

// Auth API endpoints
export const authApi = {
  // Login with email and password
  login: async (
    data: LoginRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> => {
    const response = await api.post<
      ApiResponse<{ user: User; tokens: AuthTokens }>
    >('/auth/login', data);
    return response.data;
  },

  // Register new user
  register: async (
    data: RegisterRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> => {
    const response = await api.post<
      ApiResponse<{ user: User; tokens: AuthTokens }>
    >('/auth/register', data);
    return response.data;
  },

  // Google OAuth login
  googleAuth: async (
    data: GoogleAuthRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> => {
    const response = await api.post<
      ApiResponse<{ user: User; tokens: AuthTokens }>
    >('/auth/google', data);
    return response.data;
  },

  // Refresh access token
  refreshToken: async (
    refreshToken: string,
  ): Promise<ApiResponse<AuthTokens>> => {
    const response = await api.post<ApiResponse<AuthTokens>>(
      '/auth/refresh-token',
      { refreshToken },
    );
    return response.data;
  },

  // Logout
  logout: async (): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>('/auth/logout');
    return response.data;
  },

  // Request password reset
  forgotPassword: async (email: string): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>(
      '/auth/forgot-password',
      { email },
    );
    return response.data;
  },

  // Reset password with token
  resetPassword: async (
    token: string,
    password: string,
  ): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>('/auth/reset-password', {
      token,
      password,
    });
    return response.data;
  },

  // Verify email
  verifyEmail: async (token: string): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>('/auth/verify-email', {
      token,
    });
    return response.data;
  },

  // Resend verification email
  resendVerification: async (email: string): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>(
      '/auth/resend-verification',
      { email },
    );
    return response.data;
  },

  // Get current user
  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data;
  },
};
