import { apiRequest } from '@/api/client';
import {
  BulkActionResponseSchema,
  DeleteResponseSchema,
  type BulkActionResponse,
  type DeleteResponse,
} from '@/contracts/common';
import {
  WorkspaceListResponseSchema,
  WorkspaceSchema,
  type BulkWorkspaceInput,
  type CreateWorkspaceInput,
  type UpdateWorkspaceInput,
  type Workspace,
  type WorkspaceListQuery,
  type WorkspaceListResponse,
} from '@/contracts/workspace';

export function listWorkspaces(
  query: WorkspaceListQuery,
): Promise<WorkspaceListResponse> {
  return apiRequest('/workspaces', {
    query: {
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
      plan: query.plan,
      status: query.status,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    },
    responseSchema: WorkspaceListResponseSchema,
  });
}

export function createWorkspace(
  input: CreateWorkspaceInput,
): Promise<Workspace> {
  return apiRequest('/workspaces', {
    method: 'POST',
    body: input,
    responseSchema: WorkspaceSchema,
  });
}

export function updateWorkspace(
  id: string,
  input: UpdateWorkspaceInput,
): Promise<Workspace> {
  return apiRequest(`/workspaces/${id}`, {
    method: 'PATCH',
    body: input,
    responseSchema: WorkspaceSchema,
  });
}

export function deleteWorkspace(id: string): Promise<DeleteResponse> {
  return apiRequest(`/workspaces/${id}`, {
    method: 'DELETE',
    responseSchema: DeleteResponseSchema,
  });
}

export function bulkWorkspaces(
  input: BulkWorkspaceInput,
): Promise<BulkActionResponse> {
  return apiRequest('/workspaces/bulk', {
    method: 'POST',
    body: input,
    responseSchema: BulkActionResponseSchema,
  });
}
