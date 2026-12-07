import { z } from 'zod';
import { createPaginatedResponseSchema, SortOrderSchema } from './common';

export const WorkspacePlanSchema = z.enum(['free', 'pro', 'enterprise']);
export type WorkspacePlan = z.infer<typeof WorkspacePlanSchema>;

export const WorkspaceStatusSchema = z.enum(['active', 'trial', 'suspended']);
export type WorkspaceStatus = z.infer<typeof WorkspaceStatusSchema>;

export const WorkspaceSchema = z.object({
  id: z.string(),
  name: z.string().min(2).max(60),
  slug: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, or hyphens'),
  plan: WorkspacePlanSchema,
  status: WorkspaceStatusSchema,
  seatLimit: z.number().int().min(1).max(10000),
  memberCount: z.number().int().min(0),
  ownerEmail: z.string().email(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Workspace = z.infer<typeof WorkspaceSchema>;

export const CreateWorkspaceInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Workspace name must be at least 2 characters')
    .max(60, 'Workspace name must be at most 60 characters'),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(40, 'Slug must be at most 40 characters')
    .regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers, and hyphens allowed'),
  plan: WorkspacePlanSchema,
  status: WorkspaceStatusSchema,
  seatLimit: z.coerce
    .number()
    .int('Seat limit must be an integer')
    .min(1, 'Seat limit must be at least 1')
    .max(10000, 'Seat limit cannot exceed 10,000'),
  ownerEmail: z.string().trim().email('Please enter a valid owner email'),
});
export type CreateWorkspaceInput = z.infer<typeof CreateWorkspaceInputSchema>;

export const UpdateWorkspaceInputSchema = CreateWorkspaceInputSchema.partial();
export type UpdateWorkspaceInput = z.infer<typeof UpdateWorkspaceInputSchema>;

export const WorkspaceSortFieldSchema = z.enum([
  'name',
  'plan',
  'seatLimit',
  'createdAt',
]);
export type WorkspaceSortField = z.infer<typeof WorkspaceSortFieldSchema>;

export const WorkspaceListQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(8),
  search: z.string().optional(),
  plan: WorkspacePlanSchema.optional(),
  status: WorkspaceStatusSchema.optional(),
  sortBy: WorkspaceSortFieldSchema.default('createdAt'),
  sortOrder: SortOrderSchema.default('desc'),
});
export type WorkspaceListQuery = z.input<typeof WorkspaceListQuerySchema>;

export const WorkspaceListResponseSchema =
  createPaginatedResponseSchema(WorkspaceSchema);
export type WorkspaceListResponse = z.infer<typeof WorkspaceListResponseSchema>;

export const BulkWorkspaceActionSchema = z.enum([
  'activate',
  'suspend',
  'delete',
]);
export type BulkWorkspaceAction = z.infer<typeof BulkWorkspaceActionSchema>;

export const BulkWorkspaceInputSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  action: BulkWorkspaceActionSchema,
});
export type BulkWorkspaceInput = z.infer<typeof BulkWorkspaceInputSchema>;
