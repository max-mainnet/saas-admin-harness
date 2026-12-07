import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/**
 * Deterministic CRUD Module Scaffolder for Claude Code, Codex, and human engineers.
 * Usage:
 *   pnpm run scaffold:module <singular> <plural> [--dry-run]
 * Example:
 *   pnpm run scaffold:module webhook webhooks
 */

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const positional = args.filter((a) => !a.startsWith('--'));

const singularRaw = positional[0];
const pluralRaw = positional[1];

if (!singularRaw || !pluralRaw) {
  console.error('Usage: pnpm run scaffold:module <singular> <plural> [--dry-run]');
  console.error('Example: pnpm run scaffold:module webhook webhooks');
  process.exit(1);
}

const singular = singularRaw.toLowerCase().replace(/[^a-z0-9]/g, '');
const plural = pluralRaw.toLowerCase().replace(/[^a-z0-9]/g, '');
const PascalSingular = singular.charAt(0).toUpperCase() + singular.slice(1);
const PascalPlural = plural.charAt(0).toUpperCase() + plural.slice(1);

const root = process.cwd();

const files = [
  {
    rel: `src/contracts/${singular}.ts`,
    content: `import { z } from 'zod';
import { createPaginatedResponseSchema, SortOrderSchema } from './common';

export const ${PascalSingular}StatusSchema = z.enum(['active', 'disabled']);
export type ${PascalSingular}Status = z.infer<typeof ${PascalSingular}StatusSchema>;

export const ${PascalSingular}Schema = z.object({
  id: z.string(),
  name: z.string().min(2).max(60),
  status: ${PascalSingular}StatusSchema,
  createdAt: z.string(),
});
export type ${PascalSingular} = z.infer<typeof ${PascalSingular}Schema>;

export const Create${PascalSingular}InputSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  status: ${PascalSingular}StatusSchema,
});
export type Create${PascalSingular}Input = z.infer<typeof Create${PascalSingular}InputSchema>;

export const Update${PascalSingular}InputSchema = Create${PascalSingular}InputSchema.partial();
export type Update${PascalSingular}Input = z.infer<typeof Update${PascalSingular}InputSchema>;

export const ${PascalSingular}ListQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(8),
  search: z.string().optional(),
  status: ${PascalSingular}StatusSchema.optional(),
  sortBy: z.enum(['name', 'createdAt']).default('createdAt'),
  sortOrder: SortOrderSchema.default('desc'),
});
export type ${PascalSingular}ListQuery = z.input<typeof ${PascalSingular}ListQuerySchema>;

export const ${PascalSingular}ListResponseSchema = createPaginatedResponseSchema(${PascalSingular}Schema);
export type ${PascalSingular}ListResponse = z.infer<typeof ${PascalSingular}ListResponseSchema>;
`,
  },
  {
    rel: `src/features/${plural}/api.ts`,
    content: `import { apiRequest } from '@/api/client';
import { DeleteResponseSchema, type DeleteResponse } from '@/contracts/common';
import {
  ${PascalSingular}ListResponseSchema,
  ${PascalSingular}Schema,
  type Create${PascalSingular}Input,
  type ${PascalSingular},
  type ${PascalSingular}ListQuery,
  type ${PascalSingular}ListResponse,
  type Update${PascalSingular}Input,
} from '@/contracts/${singular}';

export function list${PascalPlural}(query: ${PascalSingular}ListQuery): Promise<${PascalSingular}ListResponse> {
  return apiRequest('/${plural}', {
    query: {
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
      status: query.status,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    },
    responseSchema: ${PascalSingular}ListResponseSchema,
  });
}

export function create${PascalSingular}(input: Create${PascalSingular}Input): Promise<${PascalSingular}> {
  return apiRequest('/${plural}', {
    method: 'POST',
    body: input,
    responseSchema: ${PascalSingular}Schema,
  });
}

export function update${PascalSingular}(id: string, input: Update${PascalSingular}Input): Promise<${PascalSingular}> {
  return apiRequest(\`/${plural}/\${id}\`, {
    method: 'PATCH',
    body: input,
    responseSchema: ${PascalSingular}Schema,
  });
}

export function delete${PascalSingular}(id: string): Promise<DeleteResponse> {
  return apiRequest(\`/${plural}/\${id}\`, {
    method: 'DELETE',
    responseSchema: DeleteResponseSchema,
  });
}
`,
  },
  {
    rel: `src/features/${plural}/hooks.ts`,
    content: `import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Create${PascalSingular}Input,
  ${PascalSingular}ListQuery,
  Update${PascalSingular}Input,
} from '@/contracts/${singular}';
import { create${PascalSingular}, delete${PascalSingular}, list${PascalPlural}, update${PascalSingular} } from './api';

export const ${singular}Keys = {
  all: ['${plural}'] as const,
  list: (query: ${PascalSingular}ListQuery) => ['${plural}', 'list', query] as const,
};

export function use${PascalPlural}Query(query: ${PascalSingular}ListQuery) {
  return useQuery({
    queryKey: ${singular}Keys.list(query),
    queryFn: () => list${PascalPlural}(query),
    placeholderData: keepPreviousData,
  });
}

export function useCreate${PascalSingular}Mutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Create${PascalSingular}Input) => create${PascalSingular}(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ${singular}Keys.all });
    },
  });
}

export function useUpdate${PascalSingular}Mutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Update${PascalSingular}Input }) =>
      update${PascalSingular}(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ${singular}Keys.all });
    },
  });
}

export function useDelete${PascalSingular}Mutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => delete${PascalSingular}(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ${singular}Keys.all });
    },
  });
}
`,
  },
  {
    rel: `src/features/${plural}/${PascalSingular}FormModal.tsx`,
    content: `import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormModal } from '@/components/crud/FormModal';
import {
  Create${PascalSingular}InputSchema,
  type Create${PascalSingular}Input,
  type ${PascalSingular},
} from '@/contracts/${singular}';

export interface ${PascalSingular}FormModalProps {
  open: boolean;
  item: ${PascalSingular} | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (values: Create${PascalSingular}Input) => void;
}

export function ${PascalSingular}FormModal({
  open,
  item,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: ${PascalSingular}FormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Create${PascalSingular}Input>({
    resolver: zodResolver(Create${PascalSingular}InputSchema),
    defaultValues: { name: '', status: 'active' },
  });

  useEffect(() => {
    if (!open) return;
    reset(item ? { name: item.name, status: item.status } : { name: '', status: 'active' });
  }, [open, item, reset]);

  return (
    <FormModal
      open={open}
      title={item ? 'Edit ${PascalSingular}' : 'Create ${PascalSingular}'}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
      onClose={onClose}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div>
        <label htmlFor="${singular}-name" className="block text-sm font-medium text-slate-700">
          Name
        </label>
        <input
          id="${singular}-name"
          type="text"
          {...register('name')}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
      </div>
      <div>
        <label htmlFor="${singular}-status" className="block text-sm font-medium text-slate-700">
          Status
        </label>
        <select
          id="${singular}-status"
          {...register('status')}
          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>
    </FormModal>
  );
}
`,
  },
  {
    rel: `src/features/${plural}/${PascalPlural}Page.tsx`,
    content: `import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/crud/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/components/crud/DataTable';
import { FilterBar } from '@/components/crud/FilterBar';
import { StatusBadge } from '@/components/crud/StatusBadge';
import { useToast } from '@/components/crud/ToastProvider';
import type { Create${PascalSingular}Input, ${PascalSingular} } from '@/contracts/${singular}';
import {
  useCreate${PascalSingular}Mutation,
  useDelete${PascalSingular}Mutation,
  useUpdate${PascalSingular}Mutation,
  use${PascalPlural}Query,
} from './hooks';
import { ${PascalSingular}FormModal } from './${PascalSingular}FormModal';

export function ${PascalPlural}Page() {
  const { notify } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<${PascalSingular} | null>(null);
  const [deleting, setDeleting] = useState<${PascalSingular} | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const query = use${PascalPlural}Query({ page, pageSize: 8, search: search.trim() || undefined });
  const createMutation = useCreate${PascalSingular}Mutation();
  const updateMutation = useUpdate${PascalSingular}Mutation();
  const deleteMutation = useDelete${PascalSingular}Mutation();

  const columns: DataTableColumn<${PascalSingular}>[] = useMemo(
    () => [
      { key: 'name', header: 'Name', render: (row) => <span className="font-medium">{row.name}</span> },
      {
        key: 'status',
        header: 'Status',
        render: (row) => (
          <StatusBadge label={row.status} tone={row.status === 'active' ? 'emerald' : 'rose'} />
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        align: 'right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <button type="button" onClick={() => { setEditing(row); setModalOpen(true); }} aria-label={\`Edit \${row.name}\`} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setDeleting(row)} aria-label={\`Delete \${row.name}\`} className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const handleSubmit = async (values: Create${PascalSingular}Input) => {
    setFormError(null);
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, input: values });
        notify(\`Updated "\${values.name}"\`);
      } else {
        await createMutation.mutateAsync(values);
        notify(\`Created "\${values.name}"\`);
      }
      setModalOpen(false);
      setEditing(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-slate-900">${PascalPlural}</h1>
      <FilterBar
        search={search}
        onSearchChange={(val) => { setSearch(val); setPage(1); }}
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white">
            <Plus className="h-4 w-4" />
            New ${PascalSingular}
          </button>
        }
      />
      <DataTable
        columns={columns}
        data={query.data?.items ?? []}
        meta={query.data?.meta}
        isLoading={query.isLoading}
        error={query.error}
        onPageChange={setPage}
      />
      <${PascalSingular}FormModal
        open={modalOpen}
        item={editing}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        errorMessage={formError}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSubmit={handleSubmit}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete ${singular}"
        description={deleting ? \`Delete "\${deleting.name}"?\` : ''}
        isLoading={deleteMutation.isPending}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteMutation.mutateAsync(deleting.id);
          setDeleting(null);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
`,
  },
  {
    rel: `src/features/${plural}/${PascalPlural}Page.test.tsx`,
    content: `import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/test-utils';
import { ${PascalPlural}Page } from './${PascalPlural}Page';

describe('${PascalPlural}Page', () => {
  it('renders page heading', () => {
    const { getByRole } = renderWithProviders(<${PascalPlural}Page />);
    expect(getByRole('heading', { name: '${PascalPlural}' })).toBeInTheDocument();
  });
});
`,
  },
];

for (const file of files) {
  const abs = path.join(root, file.rel);
  if (dryRun) {
    console.log(`[dry-run] would write ${file.rel}`);
    continue;
  }
  if (fs.existsSync(abs)) {
    console.error(`❌ Refusing to overwrite existing file: ${file.rel}`);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, file.content, 'utf8');
  console.log(`✅ Created ${file.rel}`);
}

console.log('\nNext steps (enforced by pnpm verify):');
console.log(`1. Add seed data & MSW handlers for /api/v1/${plural} in src/mocks/db.ts & src/mocks/handlers.ts`);
console.log(`2. Register /${plural} route in src/App.tsx & sidebar link in src/components/layout/AppShell.tsx`);
console.log(`3. Add cross-feature isolation rule for src/features/${plural}/** in eslint.config.js`);
console.log(`4. Add EN/ZH i18n keys in src/i18n/locales/{en,zh}.ts and update scripts/generate-openapi.mjs`);
console.log('5. Run: pnpm run openapi:generate && pnpm verify');
