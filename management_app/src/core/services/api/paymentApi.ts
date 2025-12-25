import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Payment,
  PaymentMethod,
  PaymentStatus,
  QueryParams,
} from '@app-types/api.types';

export interface CreatePaymentData {
  to: string;
  amount: number;
  currency?: string;
  group?: string;
  expense?: string;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
}

export interface UpdatePaymentData {
  status?: PaymentStatus;
  method?: PaymentMethod;
  reference?: string;
  notes?: string;
}

// Payment API endpoints
export const paymentApi = {
  // Get all payments
  getPayments: async (
    params?: QueryParams & { groupId?: string },
  ): Promise<PaginatedResponse<Payment>> => {
    const response = await api.get<PaginatedResponse<Payment>>(
      '/payments',
      params,
    );
    return response.data;
  },

  // Get single payment by ID
  getPayment: async (paymentId: string): Promise<ApiResponse<Payment>> => {
    const response = await api.get<ApiResponse<Payment>>(
      `/payments/${paymentId}`,
    );
    return response.data;
  },

  // Create new payment (settle up)
  createPayment: async (
    data: CreatePaymentData,
  ): Promise<ApiResponse<Payment>> => {
    const response = await api.post<ApiResponse<Payment>>('/payments', data);
    return response.data;
  },

  // Update payment
  updatePayment: async (
    paymentId: string,
    data: UpdatePaymentData,
  ): Promise<ApiResponse<Payment>> => {
    const response = await api.put<ApiResponse<Payment>>(
      `/payments/${paymentId}`,
      data,
    );
    return response.data;
  },

  // Delete payment
  deletePayment: async (paymentId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/payments/${paymentId}`,
    );
    return response.data;
  },

  // Mark payment as completed
  completePayment: async (paymentId: string): Promise<ApiResponse<Payment>> => {
    const response = await api.post<ApiResponse<Payment>>(
      `/payments/${paymentId}/complete`,
    );
    return response.data;
  },

  // Cancel payment
  cancelPayment: async (
    paymentId: string,
    reason?: string,
  ): Promise<ApiResponse<Payment>> => {
    const response = await api.post<ApiResponse<Payment>>(
      `/payments/${paymentId}/cancel`,
      { reason },
    );
    return response.data;
  },

  // Get payments for a group
  getGroupPayments: async (
    groupId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<Payment>> => {
    const response = await api.get<PaginatedResponse<Payment>>(
      `/groups/${groupId}/payments`,
      params,
    );
    return response.data;
  },

  // Get payment summary
  getPaymentSummary: async (params?: {
    startDate?: string;
    endDate?: string;
    groupId?: string;
  }): Promise<
    ApiResponse<{
      totalSent: number;
      totalReceived: number;
      pendingPayments: number;
      completedPayments: number;
      byMethod: { method: PaymentMethod; count: number; amount: number }[];
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalSent: number;
        totalReceived: number;
        pendingPayments: number;
        completedPayments: number;
        byMethod: { method: PaymentMethod; count: number; amount: number }[];
      }>
    >('/payments/summary', params);
    return response.data;
  },
};
