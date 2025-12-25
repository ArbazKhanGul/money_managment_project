import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Category,
  CategoryType,
  QueryParams,
} from '@app-types/api.types';

export interface CreateCategoryData {
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  parentCategory?: string;
}

export interface UpdateCategoryData extends Partial<CreateCategoryData> {
  isActive?: boolean;
}

// Category API endpoints
export const categoryApi = {
  // Get all categories
  getCategories: async (
    params?: QueryParams & { type?: CategoryType },
  ): Promise<PaginatedResponse<Category>> => {
    const response = await api.get<PaginatedResponse<Category>>(
      '/categories',
      params,
    );
    return response.data;
  },

  // Get expense categories
  getExpenseCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await api.get<ApiResponse<Category[]>>(
      '/categories/expense',
    );
    return response.data;
  },

  // Get income categories
  getIncomeCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await api.get<ApiResponse<Category[]>>(
      '/categories/income',
    );
    return response.data;
  },

  // Get single category by ID
  getCategory: async (categoryId: string): Promise<ApiResponse<Category>> => {
    const response = await api.get<ApiResponse<Category>>(
      `/categories/${categoryId}`,
    );
    return response.data;
  },

  // Create new category
  createCategory: async (
    data: CreateCategoryData,
  ): Promise<ApiResponse<Category>> => {
    const response = await api.post<ApiResponse<Category>>('/categories', data);
    return response.data;
  },

  // Update category
  updateCategory: async (
    categoryId: string,
    data: UpdateCategoryData,
  ): Promise<ApiResponse<Category>> => {
    const response = await api.put<ApiResponse<Category>>(
      `/categories/${categoryId}`,
      data,
    );
    return response.data;
  },

  // Delete category
  deleteCategory: async (categoryId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/categories/${categoryId}`,
    );
    return response.data;
  },

  // Get default/system categories
  getSystemCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await api.get<ApiResponse<Category[]>>(
      '/categories/system',
    );
    return response.data;
  },

  // Merge categories (move all items from one category to another)
  mergeCategories: async (
    fromCategoryId: string,
    toCategoryId: string,
  ): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>('/categories/merge', {
      fromCategory: fromCategoryId,
      toCategory: toCategoryId,
    });
    return response.data;
  },
};
