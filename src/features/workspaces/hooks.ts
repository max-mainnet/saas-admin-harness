import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  BulkWorkspaceInput,
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  WorkspaceListQuery,
} from '@/contracts/workspace';
import {
  bulkWorkspaces,
  createWorkspace,
  deleteWorkspace,
  listWorkspaces,
  updateWorkspace,
} from './api';

export const workspaceKeys = {
  all: ['workspaces'] as const,
  list: (query: WorkspaceListQuery) => ['workspaces', 'list', query] as const,
};

export function useWorkspacesQuery(query: WorkspaceListQuery) {
  return useQuery({
    queryKey: workspaceKeys.list(query),
    queryFn: () => listWorkspaces(query),
    placeholderData: keepPreviousData,
  });
}

export function useCreateWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWorkspaceInput) => createWorkspace(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
    },
  });
}

export function useUpdateWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateWorkspaceInput }) =>
      updateWorkspace(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}

export function useDeleteWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWorkspace(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}

export function useBulkWorkspacesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BulkWorkspaceInput) => bulkWorkspaces(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['members'] });
    },
  });
}
