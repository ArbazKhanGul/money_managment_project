import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Bill,
  BillStatus,
  RecurringFrequency,
  QueryParams,
} from '@app-types/api.types';

export interface CreateBillData {
  name: string;
  amount: number;
  currency?: string;
  category: string;
  dueDate: string;
  frequency: RecurringFrequency;
  interval?: number;
  autopay?: boolean;
  linkedAccount?: string;
  reminderDays?: number;
  vendor?: string;
  notes?: string;
}

export interface UpdateBillData extends Partial<CreateBillData> {
  status?: BillStatus;
}

// Bill API endpoints
export const billApi = {
  // Get all bills
  getBills: async (params?: QueryParams): Promise<PaginatedResponse<Bill>> => {
    const response = await api.get<PaginatedResponse<Bill>>('/bills', params);
    return response.data;
  },

  // Get upcoming bills
  getUpcomingBills: async (days?: number): Promise<ApiResponse<Bill[]>> => {
    const response = await api.get<ApiResponse<Bill[]>>('/bills/upcoming', {
      days: days || 30,
    });
    return response.data;
  },

  // Get overdue bills
  getOverdueBills: async (): Promise<ApiResponse<Bill[]>> => {
    const response = await api.get<ApiResponse<Bill[]>>('/bills/overdue');
    return response.data;
  },

  // Get single bill by ID
  getBill: async (billId: string): Promise<ApiResponse<Bill>> => {
    const response = await api.get<ApiResponse<Bill>>(`/bills/${billId}`);
    return response.data;
  },

  // Create new bill
  createBill: async (data: CreateBillData): Promise<ApiResponse<Bill>> => {
    const response = await api.post<ApiResponse<Bill>>('/bills', data);
    return response.data;
  },

  // Update bill
  updateBill: async (
    billId: string,
    data: UpdateBillData,
  ): Promise<ApiResponse<Bill>> => {
    const response = await api.put<ApiResponse<Bill>>(`/bills/${billId}`, data);
    return response.data;
  },

  // Delete bill
  deleteBill: async (billId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(`/bills/${billId}`);
    return response.data;
  },

  // Mark bill as paid
  markPaid: async (
    billId: string,
    paidDate?: string,
  ): Promise<ApiResponse<Bill>> => {
    const response = await api.post<ApiResponse<Bill>>(
      `/bills/${billId}/paid`,
      { paidDate },
    );
    return response.data;
  },

  // Skip bill occurrence
  skipBill: async (
    billId: string,
    reason?: string,
  ): Promise<ApiResponse<Bill>> => {
    const response = await api.post<ApiResponse<Bill>>(
      `/bills/${billId}/skip`,
      { reason },
    );
    return response.data;
  },

  // Get bills summary
  getBillsSummary: async (): Promise<
    ApiResponse<{
      totalMonthly: number;
      totalYearly: number;
      upcomingCount: number;
      overdueCount: number;
      paidThisMonth: number;
      byCategory: { category: string; amount: number; count: number }[];
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalMonthly: number;
        totalYearly: number;
        upcomingCount: number;
        overdueCount: number;
        paidThisMonth: number;
        byCategory: { category: string; amount: number; count: number }[];
      }>
    >('/bills/summary');
    return response.data;
  },
};
