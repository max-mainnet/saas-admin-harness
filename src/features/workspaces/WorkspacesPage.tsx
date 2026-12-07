import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/crud/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/components/crud/DataTable';
import { FilterBar } from '@/components/crud/FilterBar';
import { StatusBadge, type BadgeTone } from '@/components/crud/StatusBadge';
import { useToast } from '@/components/crud/ToastProvider';
import type { SortOrder } from '@/contracts/common';
import type {
  CreateWorkspaceInput,
  Workspace,
  WorkspacePlan,
  WorkspaceSortField,
  WorkspaceStatus,
} from '@/contracts/workspace';
import {
  useCreateWorkspaceMutation,
  useDeleteWorkspaceMutation,
  useUpdateWorkspaceMutation,
  useWorkspacesQuery,
} from './hooks';
import { WorkspaceFormModal } from './WorkspaceFormModal';

const STATUS_TONE: Record<WorkspaceStatus, BadgeTone> = {
  active: 'emerald',
  trial: 'amber',
  suspended: 'rose',
};

const PLAN_TONE: Record<WorkspacePlan, BadgeTone> = {
  free: 'slate',
  pro: 'sky',
  enterprise: 'indigo',
};

export function WorkspacesPage() {
  const { notify } = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [plan, setPlan] = useState<WorkspacePlan | ''>('');
  const [status, setStatus] = useState<WorkspaceStatus | ''>('');
  const [sortBy, setSortBy] = useState<WorkspaceSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Workspace | null>(null);
  const [deleting, setDeleting] = useState<Workspace | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const query = useWorkspacesQuery({
    page,
    pageSize: 8,
    search: search.trim() || undefined,
    plan: plan || undefined,
    status: status || undefined,
    sortBy,
    sortOrder,
  });

  const createMutation = useCreateWorkspaceMutation();
  const updateMutation = useUpdateWorkspaceMutation();
  const deleteMutation = useDeleteWorkspaceMutation();

  const handleSortChange = (field: string) => {
    const nextField = field as WorkspaceSortField;
    if (sortBy === nextField) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(nextField);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditing(null);
    setFormError(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (workspace: Workspace) => {
    setEditing(workspace);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (values: CreateWorkspaceInput) => {
    setFormError(null);
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, input: values });
        notify(`Updated workspace "${values.name}"`);
      } else {
        await createMutation.mutateAsync(values);
        notify(`Created workspace "${values.name}"`);
      }
      setModalOpen(false);
      setEditing(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save workspace.',
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      notify(`Deleted workspace "${deleting.name}"`);
      setDeleting(null);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to delete workspace.',
        'error',
      );
    }
  };

  const columns: DataTableColumn<Workspace>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Workspace',
        sortKey: 'name',
        render: (row) => (
          <div>
            <div className="font-medium text-slate-900">{row.name}</div>
            <div className="text-xs text-slate-500">/{row.slug}</div>
          </div>
        ),
      },
      {
        key: 'plan',
        header: 'Plan',
        sortKey: 'plan',
        render: (row) => (
          <StatusBadge label={row.plan} tone={PLAN_TONE[row.plan]} />
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => (
          <StatusBadge label={row.status} tone={STATUS_TONE[row.status]} />
        ),
      },
      {
        key: 'seatLimit',
        header: 'Seats',
        sortKey: 'seatLimit',
        render: (row) => <span className="tabular-nums">{row.seatLimit}</span>,
      },
      {
        key: 'ownerEmail',
        header: 'Owner',
        render: (row) => <span className="text-slate-600">{row.ownerEmail}</span>,
      },
      {
        key: 'actions',
        header: 'Actions',
        align: 'right',
        render: (row) => (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleOpenEdit(row)}
              aria-label={`Edit ${row.name}`}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeleting(row)}
              aria-label={`Delete ${row.name}`}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const hasActiveFilters = Boolean(search || plan || status);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Workspaces
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage SaaS customer tenants, subscription tiers, and seat quotas.
        </p>
      </div>

      <FilterBar
        search={search}
        searchPlaceholder="Search by name, slug, or owner..."
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        filters={[
          {
            id: 'plan',
            label: 'Plans',
            value: plan,
            options: [
              { label: 'Free', value: 'free' },
              { label: 'Pro', value: 'pro' },
              { label: 'Enterprise', value: 'enterprise' },
            ],
            onChange: (val) => {
              setPlan(val as WorkspacePlan | '');
              setPage(1);
            },
          },
          {
            id: 'status',
            label: 'Statuses',
            value: status,
            options: [
              { label: 'Active', value: 'active' },
              { label: 'Trial', value: 'trial' },
              { label: 'Suspended', value: 'suspended' },
            ],
            onChange: (val) => {
              setStatus(val as WorkspaceStatus | '');
              setPage(1);
            },
          },
        ]}
        hasActiveFilters={hasActiveFilters}
        onReset={() => {
          setSearch('');
          setPlan('');
          setStatus('');
          setPage(1);
        }}
        actions={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            New Workspace
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={query.data?.items ?? []}
        meta={query.data?.meta}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onPageChange={setPage}
        emptyTitle="No workspaces found"
        emptyDescription="Create a new workspace or clear your current filters."
      />

      <WorkspaceFormModal
        open={modalOpen}
        workspace={editing}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        errorMessage={formError}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete workspace"
        description={
          deleting
            ? `Are you sure you want to delete "${deleting.name}"? Associated members will also be removed.`
            : ''
        }
        confirmLabel="Delete Workspace"
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
