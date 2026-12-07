import { z } from 'zod';

export const SortOrderSchema = z.enum(['asc', 'desc']);
export type SortOrder = z.infer<typeof SortOrderSchema>;

export const PaginationMetaSchema = z.object({
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1).max(100),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(1),
});
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

export function createPaginatedResponseSchema<T extends z.ZodTypeAny>(
  itemSchema: T,
) {
  return z.object({
    items: z.array(itemSchema),
    meta: PaginationMetaSchema,
  });
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.string(), z.unknown()).optional(),
});
export type ApiErrorPayload = z.infer<typeof ApiErrorSchema>;

export const DeleteResponseSchema = z.object({
  id: z.string(),
  deleted: z.literal(true),
});
export type DeleteResponse = z.infer<typeof DeleteResponseSchema>;

export const BulkActionResponseSchema = z.object({
  affectedCount: z.number().int().min(0),
});
export type BulkActionResponse = z.infer<typeof BulkActionResponseSchema>;
