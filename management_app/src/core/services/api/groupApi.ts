import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Group,
  GroupType,
  Balance,
  QueryParams,
} from '@app-types/api.types';

export interface CreateGroupData {
  name: string;
  description?: string;
  type: GroupType;
  image?: string;
  simplifyDebts?: boolean;
  members?: string[]; // User IDs
}

export interface UpdateGroupData {
  name?: string;
  description?: string;
  type?: GroupType;
  image?: string;
  simplifyDebts?: boolean;
}

export interface AddMemberData {
  userId: string;
  role?: 'admin' | 'member';
}

// Group API endpoints
export const groupApi = {
  // Get all groups for current user
  getGroups: async (
    params?: QueryParams,
  ): Promise<PaginatedResponse<Group>> => {
    const response = await api.get<PaginatedResponse<Group>>('/groups', params);
    return response.data;
  },

  // Get single group by ID
  getGroup: async (groupId: string): Promise<ApiResponse<Group>> => {
    const response = await api.get<ApiResponse<Group>>(`/groups/${groupId}`);
    return response.data;
  },

  // Create new group
  createGroup: async (data: CreateGroupData): Promise<ApiResponse<Group>> => {
    const response = await api.post<ApiResponse<Group>>('/groups', data);
    return response.data;
  },

  // Update group
  updateGroup: async (
    groupId: string,
    data: UpdateGroupData,
  ): Promise<ApiResponse<Group>> => {
    const response = await api.put<ApiResponse<Group>>(
      `/groups/${groupId}`,
      data,
    );
    return response.data;
  },

  // Delete group
  deleteGroup: async (groupId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(`/groups/${groupId}`);
    return response.data;
  },

  // Add member to group
  addMember: async (
    groupId: string,
    data: AddMemberData,
  ): Promise<ApiResponse<Group>> => {
    const response = await api.post<ApiResponse<Group>>(
      `/groups/${groupId}/members`,
      data,
    );
    return response.data;
  },

  // Remove member from group
  removeMember: async (
    groupId: string,
    userId: string,
  ): Promise<ApiResponse<Group>> => {
    const response = await api.delete<ApiResponse<Group>>(
      `/groups/${groupId}/members/${userId}`,
    );
    return response.data;
  },

  // Update member role
  updateMemberRole: async (
    groupId: string,
    userId: string,
    role: 'admin' | 'member',
  ): Promise<ApiResponse<Group>> => {
    const response = await api.put<ApiResponse<Group>>(
      `/groups/${groupId}/members/${userId}`,
      { role },
    );
    return response.data;
  },

  // Leave group
  leaveGroup: async (groupId: string): Promise<ApiResponse<void>> => {
    const response = await api.post<ApiResponse<void>>(
      `/groups/${groupId}/leave`,
    );
    return response.data;
  },

  // Get group balances
  getGroupBalances: async (
    groupId: string,
  ): Promise<ApiResponse<Balance[]>> => {
    const response = await api.get<ApiResponse<Balance[]>>(
      `/groups/${groupId}/balances`,
    );
    return response.data;
  },

  // Simplify debts in group
  simplifyDebts: async (groupId: string): Promise<ApiResponse<Balance[]>> => {
    const response = await api.post<ApiResponse<Balance[]>>(
      `/groups/${groupId}/simplify`,
    );
    return response.data;
  },

  // Get group stats
  getGroupStats: async (
    groupId: string,
  ): Promise<
    ApiResponse<{
      totalExpenses: number;
      yourShare: number;
      youOwe: number;
      youAreOwed: number;
      memberCount: number;
      expenseCount: number;
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalExpenses: number;
        yourShare: number;
        youOwe: number;
        youAreOwed: number;
        memberCount: number;
        expenseCount: number;
      }>
    >(`/groups/${groupId}/stats`);
    return response.data;
  },
};
