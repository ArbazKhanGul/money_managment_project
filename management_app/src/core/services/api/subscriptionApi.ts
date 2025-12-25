import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Subscription,
  SubscriptionStatus,
  RecurringFrequency,
  QueryParams,
} from '@app-types/api.types';

export interface CreateSubscriptionData {
  name: string;
  amount: number;
  currency?: string;
  category: string;
  billingCycle: RecurringFrequency;
  startDate: string;
  nextBillingDate?: string;
  endDate?: string;
  provider: string;
  linkedAccount?: string;
  notes?: string;
}

export interface UpdateSubscriptionData
  extends Partial<CreateSubscriptionData> {
  status?: SubscriptionStatus;
}

// Subscription API endpoints
export const subscriptionApi = {
  // Get all subscriptions
  getSubscriptions: async (
    params?: QueryParams,
  ): Promise<PaginatedResponse<Subscription>> => {
    const response = await api.get<PaginatedResponse<Subscription>>(
      '/subscriptions',
      params,
    );
    return response.data;
  },

  // Get active subscriptions
  getActiveSubscriptions: async (): Promise<ApiResponse<Subscription[]>> => {
    const response = await api.get<ApiResponse<Subscription[]>>(
      '/subscriptions/active',
    );
    return response.data;
  },

  // Get single subscription by ID
  getSubscription: async (
    subscriptionId: string,
  ): Promise<ApiResponse<Subscription>> => {
    const response = await api.get<ApiResponse<Subscription>>(
      `/subscriptions/${subscriptionId}`,
    );
    return response.data;
  },

  // Create new subscription
  createSubscription: async (
    data: CreateSubscriptionData,
  ): Promise<ApiResponse<Subscription>> => {
    const response = await api.post<ApiResponse<Subscription>>(
      '/subscriptions',
      data,
    );
    return response.data;
  },

  // Update subscription
  updateSubscription: async (
    subscriptionId: string,
    data: UpdateSubscriptionData,
  ): Promise<ApiResponse<Subscription>> => {
    const response = await api.put<ApiResponse<Subscription>>(
      `/subscriptions/${subscriptionId}`,
      data,
    );
    return response.data;
  },

  // Delete subscription
  deleteSubscription: async (
    subscriptionId: string,
  ): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/subscriptions/${subscriptionId}`,
    );
    return response.data;
  },

  // Pause subscription
  pauseSubscription: async (
    subscriptionId: string,
  ): Promise<ApiResponse<Subscription>> => {
    const response = await api.post<ApiResponse<Subscription>>(
      `/subscriptions/${subscriptionId}/pause`,
    );
    return response.data;
  },

  // Resume subscription
  resumeSubscription: async (
    subscriptionId: string,
  ): Promise<ApiResponse<Subscription>> => {
    const response = await api.post<ApiResponse<Subscription>>(
      `/subscriptions/${subscriptionId}/resume`,
    );
    return response.data;
  },

  // Cancel subscription
  cancelSubscription: async (
    subscriptionId: string,
    endDate?: string,
  ): Promise<ApiResponse<Subscription>> => {
    const response = await api.post<ApiResponse<Subscription>>(
      `/subscriptions/${subscriptionId}/cancel`,
      { endDate },
    );
    return response.data;
  },

  // Get subscriptions summary
  getSubscriptionsSummary: async (): Promise<
    ApiResponse<{
      totalMonthly: number;
      totalYearly: number;
      activeCount: number;
      pausedCount: number;
      upcomingRenewals: Subscription[];
      byCategory: { category: string; amount: number; count: number }[];
      byProvider: { provider: string; amount: number; count: number }[];
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalMonthly: number;
        totalYearly: number;
        activeCount: number;
        pausedCount: number;
        upcomingRenewals: Subscription[];
        byCategory: { category: string; amount: number; count: number }[];
        byProvider: { provider: string; amount: number; count: number }[];
      }>
    >('/subscriptions/summary');
    return response.data;
  },
};
