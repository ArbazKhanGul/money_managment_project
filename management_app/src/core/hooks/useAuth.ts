import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@services/api';
import { useAuthStore } from '@stores/authStore';
import { useUIStore } from '@stores/uiStore';
import { QUERY_KEYS } from '@config/constants';
import type {
  LoginRequest,
  RegisterRequest,
  GoogleAuthRequest,
} from '@app-types/api.types';

// Login Mutation
export const useLogin = () => {
  const { setCredentials } = useAuthStore();
  const { showToast } = useUIStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: response => {
      if (response.success && response.data) {
        setCredentials(response.data.user, response.data.tokens);
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
        showToast({
          type: 'success',
          title: 'Welcome back!',
          message: response.message,
        });
      }
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Login failed',
        message: error.message,
      });
    },
  });
};

// Register Mutation
export const useRegister = () => {
  const { setCredentials } = useAuthStore();
  const { showToast } = useUIStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: response => {
      if (response.success && response.data) {
        setCredentials(response.data.user, response.data.tokens);
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
        showToast({
          type: 'success',
          title: 'Account created!',
          message: 'Welcome to MoneyManager',
        });
      }
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Registration failed',
        message: error.message,
      });
    },
  });
};

// Google Auth Mutation
export const useGoogleAuth = () => {
  const { setCredentials } = useAuthStore();
  const { showToast } = useUIStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: GoogleAuthRequest) => authApi.googleAuth(data),
    onSuccess: response => {
      if (response.success && response.data) {
        setCredentials(response.data.user, response.data.tokens);
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
        showToast({
          type: 'success',
          title: 'Welcome!',
          message: response.message,
        });
      }
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Google sign-in failed',
        message: error.message,
      });
    },
  });
};

// Logout Mutation
export const useLogout = () => {
  const { logout } = useAuthStore();
  const { showToast, reset: resetUI } = useUIStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      logout();
      resetUI();
      queryClient.clear();
      showToast({
        type: 'success',
        title: 'Logged out',
        message: 'See you soon!',
      });
    },
    onError: () => {
      // Logout locally even if API fails
      logout();
      queryClient.clear();
    },
  });
};

// Forgot Password Mutation
export const useForgotPassword = () => {
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (email: string) => authApi.forgotPassword(email),
    onSuccess: response => {
      showToast({
        type: 'success',
        title: 'Email sent',
        message: 'Check your email for password reset instructions',
      });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', title: 'Failed', message: error.message });
    },
  });
};

// Reset Password Mutation
export const useResetPassword = () => {
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      authApi.resetPassword(token, password),
    onSuccess: () => {
      showToast({
        type: 'success',
        title: 'Password reset',
        message: 'You can now login with your new password',
      });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', title: 'Failed', message: error.message });
    },
  });
};

// Verify Email Mutation
export const useVerifyEmail = () => {
  const { showToast } = useUIStore();
  const { updateUser } = useAuthStore();

  return useMutation({
    mutationFn: (token: string) => authApi.verifyEmail(token),
    onSuccess: () => {
      updateUser({ isVerified: true });
      showToast({
        type: 'success',
        title: 'Email verified!',
        message: 'Your account is now verified',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Verification failed',
        message: error.message,
      });
    },
  });
};

// Resend Verification Email Mutation
export const useResendVerification = () => {
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (email: string) => authApi.resendVerification(email),
    onSuccess: () => {
      showToast({
        type: 'success',
        title: 'Email sent',
        message: 'Check your email for verification link',
      });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', title: 'Failed', message: error.message });
    },
  });
};
