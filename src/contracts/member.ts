import { z } from 'zod';
import { createPaginatedResponseSchema, SortOrderSchema } from './common';

export const MemberRoleSchema = z.enum(['owner', 'admin', 'member']);
export type MemberRole = z.infer<typeof MemberRoleSchema>;

export const MemberStatusSchema = z.enum(['active', 'invited', 'disabled']);
export type MemberStatus = z.infer<typeof MemberStatusSchema>;

export const MemberSchema = z.object({
  id: z.string(),
  name: z.string().min(2).max(60),
  email: z.string().email(),
  workspaceId: z.string().min(1),
  workspaceName: z.string(),
  role: MemberRoleSchema,
  status: MemberStatusSchema,
  lastActiveAt: z.string(),
  createdAt: z.string(),
});
export type Member = z.infer<typeof MemberSchema>;

export const CreateMemberInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(60, 'Full name must be at most 60 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  workspaceId: z.string().min(1, 'Please select a workspace'),
  role: MemberRoleSchema,
  status: MemberStatusSchema,
});
export type CreateMemberInput = z.infer<typeof CreateMemberInputSchema>;

export const UpdateMemberInputSchema = CreateMemberInputSchema.partial();
export type UpdateMemberInput = z.infer<typeof UpdateMemberInputSchema>;

export const MemberSortFieldSchema = z.enum(['name', 'role', 'createdAt']);
export type MemberSortField = z.infer<typeof MemberSortFieldSchema>;

export const MemberListQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(8),
  search: z.string().optional(),
  workspaceId: z.string().optional(),
  role: MemberRoleSchema.optional(),
  status: MemberStatusSchema.optional(),
  sortBy: MemberSortFieldSchema.default('createdAt'),
  sortOrder: SortOrderSchema.default('desc'),
});
export type MemberListQuery = z.input<typeof MemberListQuerySchema>;

export const MemberListResponseSchema =
  createPaginatedResponseSchema(MemberSchema);
export type MemberListResponse = z.infer<typeof MemberListResponseSchema>;

export const BulkMemberActionSchema = z.enum(['activate', 'disable', 'delete']);
export type BulkMemberAction = z.infer<typeof BulkMemberActionSchema>;

export const BulkMemberInputSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  action: BulkMemberActionSchema,
});
export type BulkMemberInput = z.infer<typeof BulkMemberInputSchema>;
