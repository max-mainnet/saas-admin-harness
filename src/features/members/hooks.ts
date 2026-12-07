import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  BulkMemberInput,
  CreateMemberInput,
  MemberListQuery,
  UpdateMemberInput,
} from '@/contracts/member';
import {
  bulkMembers,
  createMember,
  deleteMember,
  listMembers,
  listWorkspaceOptions,
  updateMember,
} from './api';

export const memberKeys = {
  all: ['members'] as const,
  list: (query: MemberListQuery) => ['members', 'list', query] as const,
  workspaceOptions: ['workspaces', 'options'] as const,
};

export function useMembersQuery(query: MemberListQuery) {
  return useQuery({
    queryKey: memberKeys.list(query),
    queryFn: () => listMembers(query),
    placeholderData: keepPreviousData,
  });
}

export function useWorkspaceOptionsQuery() {
  return useQuery({
    queryKey: memberKeys.workspaceOptions,
    queryFn: listWorkspaceOptions,
  });
}

export function useCreateMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMemberInput) => createMember(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
}

export function useUpdateMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMemberInput }) =>
      updateMember(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
}

export function useDeleteMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMember(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
}

export function useBulkMembersMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BulkMemberInput) => bulkMembers(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });
}
