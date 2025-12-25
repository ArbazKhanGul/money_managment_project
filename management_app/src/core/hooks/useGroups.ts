import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { groupApi, expenseApi, paymentApi } from '@services/api';
import { useUIStore } from '@stores/uiStore';
import { QUERY_KEYS } from '@config/constants';
import type {
  CreateGroupData,
  UpdateGroupData,
  AddMemberData,
} from '@services/api/groupApi';
import type { QueryParams } from '@app-types/api.types';

// Get all groups
export const useGroups = (params?: QueryParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.GROUPS, params],
    queryFn: () => groupApi.getGroups(params),
  });
};

// Get single group
export const useGroup = (groupId: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.GROUP(groupId),
    queryFn: () => groupApi.getGroup(groupId),
    enabled: !!groupId,
  });
};

// Get group balances
export const useGroupBalances = (groupId: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.GROUP_BALANCES(groupId),
    queryFn: () => groupApi.getGroupBalances(groupId),
    enabled: !!groupId,
  });
};

// Get group expenses
export const useGroupExpenses = (groupId: string, params?: QueryParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.GROUP_EXPENSES(groupId), params],
    queryFn: () => expenseApi.getGroupExpenses(groupId, params),
    enabled: !!groupId,
  });
};

// Get group summary
export const useGroupSummary = (groupId: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.GROUP(groupId), 'summary'],
    queryFn: () => groupApi.getGroupSummary(groupId),
    enabled: !!groupId,
  });
};

// Create group
export const useCreateGroup = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: CreateGroupData) => groupApi.createGroup(data),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS });
      showToast({
        type: 'success',
        title: 'Group created',
        message: response.message,
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to create group',
        message: error.message,
      });
    },
  });
};

// Update group
export const useUpdateGroup = (groupId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: UpdateGroupData) => groupApi.updateGroup(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUP(groupId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS });
      showToast({ type: 'success', title: 'Group updated' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to update group',
        message: error.message,
      });
    },
  });
};

// Delete group
export const useDeleteGroup = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (groupId: string) => groupApi.deleteGroup(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS });
      showToast({ type: 'success', title: 'Group deleted' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to delete group',
        message: error.message,
      });
    },
  });
};

// Add member to group
export const useAddGroupMember = (groupId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: AddMemberData) => groupApi.addMember(groupId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUP(groupId) });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.GROUP_MEMBERS(groupId),
      });
      showToast({ type: 'success', title: 'Member added' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to add member',
        message: error.message,
      });
    },
  });
};

// Remove member from group
export const useRemoveGroupMember = (groupId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (userId: string) => groupApi.removeMember(groupId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUP(groupId) });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.GROUP_MEMBERS(groupId),
      });
      showToast({ type: 'success', title: 'Member removed' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to remove member',
        message: error.message,
      });
    },
  });
};

// Leave group
export const useLeaveGroup = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (groupId: string) => groupApi.leaveGroup(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS });
      showToast({ type: 'success', title: 'Left group' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to leave group',
        message: error.message,
      });
    },
  });
};

// Simplify debts
export const useSimplifyDebts = (groupId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: () => groupApi.simplifyDebts(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.GROUP_BALANCES(groupId),
      });
      showToast({ type: 'success', title: 'Debts simplified' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to simplify debts',
        message: error.message,
      });
    },
  });
};
