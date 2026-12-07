import { apiRequest } from '@/api/client';
import {
  BulkActionResponseSchema,
  DeleteResponseSchema,
  type BulkActionResponse,
  type DeleteResponse,
} from '@/contracts/common';
import {
  MemberListResponseSchema,
  MemberSchema,
  type BulkMemberInput,
  type CreateMemberInput,
  type Member,
  type MemberListQuery,
  type MemberListResponse,
  type UpdateMemberInput,
} from '@/contracts/member';
import {
  WorkspaceListResponseSchema,
  type Workspace,
} from '@/contracts/workspace';

export function listMembers(
  query: MemberListQuery,
): Promise<MemberListResponse> {
  return apiRequest('/members', {
    query: {
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
      workspaceId: query.workspaceId,
      role: query.role,
      status: query.status,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    },
    responseSchema: MemberListResponseSchema,
  });
}

export async function listWorkspaceOptions(): Promise<Workspace[]> {
  const res = await apiRequest('/workspaces', {
    query: { page: 1, pageSize: 100, sortBy: 'name', sortOrder: 'asc' },
    responseSchema: WorkspaceListResponseSchema,
  });
  return res.items;
}

export function createMember(input: CreateMemberInput): Promise<Member> {
  return apiRequest('/members', {
    method: 'POST',
    body: input,
    responseSchema: MemberSchema,
  });
}

export function updateMember(
  id: string,
  input: UpdateMemberInput,
): Promise<Member> {
  return apiRequest(`/members/${id}`, {
    method: 'PATCH',
    body: input,
    responseSchema: MemberSchema,
  });
}

export function deleteMember(id: string): Promise<DeleteResponse> {
  return apiRequest(`/members/${id}`, {
    method: 'DELETE',
    responseSchema: DeleteResponseSchema,
  });
}

export function bulkMembers(
  input: BulkMemberInput,
): Promise<BulkActionResponse> {
  return apiRequest('/members/bulk', {
    method: 'POST',
    body: input,
    responseSchema: BulkActionResponseSchema,
  });
}
