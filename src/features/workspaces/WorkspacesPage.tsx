import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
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
import { useI18n } from '@/i18n/I18nProvider';
import {
  useBulkWorkspacesMutation,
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
  const { t } = useI18n();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [plan, setPlan] = useState<WorkspacePlan | ''>('');
  const [status, setStatus] = useState<WorkspaceStatus | ''>('');
  const [sortBy, setSortBy] = useState<WorkspaceSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Workspace | null>(null);
  const [deleting, setDeleting] = useState<Workspace | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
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
  const bulkMutation = useBulkWorkspacesMutation();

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
        notify(t('workspaces.toastUpdated', { name: values.name }));
      } else {
        await createMutation.mutateAsync(values);
        notify(t('workspaces.toastCreated', { name: values.name }));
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
      notify(t('workspaces.toastDeleted', { name: deleting.name }));
      setSelectedIds((prev) => prev.filter((id) => id !== deleting.id));
      setDeleting(null);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to delete workspace.',
        'error',
      );
    }
  };

  const handleBulkStatus = async (action: 'activate' | 'suspend') => {
    if (selectedIds.length === 0) return;
    try {
      const res = await bulkMutation.mutateAsync({ ids: selectedIds, action });
      notify(t('common.bulkToastUpdated', { count: res.affectedCount }));
      setSelectedIds([]);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Bulk update failed.',
        'error',
      );
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    try {
      const res = await bulkMutation.mutateAsync({
        ids: selectedIds,
        action: 'delete',
      });
      notify(t('common.bulkToastDeleted', { count: res.affectedCount }));
      setSelectedIds([]);
      setBulkDeleteOpen(false);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Bulk delete failed.',
        'error',
      );
    }
  };

  const columns: DataTableColumn<Workspace>[] = useMemo(
    () => [
      {
        key: 'name',
        header: t('workspaces.colWorkspace'),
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
        header: t('workspaces.colPlan'),
        sortKey: 'plan',
        render: (row) => (
          <StatusBadge
            label={t(`workspaces.plan.${row.plan}`)}
            tone={PLAN_TONE[row.plan]}
          />
        ),
      },
      {
        key: 'status',
        header: t('workspaces.colStatus'),
        render: (row) => (
          <StatusBadge
            label={t(`workspaces.status.${row.status}`)}
            tone={STATUS_TONE[row.status]}
          />
        ),
      },
      {
        key: 'seatLimit',
        header: t('workspaces.colSeats'),
        sortKey: 'seatLimit',
        render: (row) => (
          <Link
            to={`/members?workspaceId=${row.id}`}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-slate-700 tabular-nums hover:bg-slate-100 hover:text-slate-900"
            title={t('workspaces.viewMembers')}
          >
            <Users className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-medium text-slate-900">{row.memberCount}</span>
            <span className="text-slate-400">/ {row.seatLimit}</span>
          </Link>
        ),
      },
      {
        key: 'ownerEmail',
        header: t('workspaces.colOwner'),
        render: (row) => (
          <span className="text-slate-600">{row.ownerEmail}</span>
        ),
      },
      {
        key: 'actions',
        header: t('common.actions'),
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
    [t],
  );

  const hasActiveFilters = Boolean(search || plan || status);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          {t('workspaces.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {t('workspaces.description')}
        </p>
      </div>

      <FilterBar
        search={search}
        searchPlaceholder={t('workspaces.searchPlaceholder')}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        filters={[
          {
            id: 'plan',
            label: t('workspaces.filterPlans'),
            value: plan,
            options: [
              { label: t('workspaces.plan.free'), value: 'free' },
              { label: t('workspaces.plan.pro'), value: 'pro' },
              { label: t('workspaces.plan.enterprise'), value: 'enterprise' },
            ],
            onChange: (val) => {
              setPlan(val as WorkspacePlan | '');
              setPage(1);
            },
          },
          {
            id: 'status',
            label: t('workspaces.filterStatuses'),
            value: status,
            options: [
              { label: t('workspaces.status.active'), value: 'active' },
              { label: t('workspaces.status.trial'), value: 'trial' },
              { label: t('workspaces.status.suspended'), value: 'suspended' },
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
            {t('workspaces.newButton')}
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
        emptyTitle={t('workspaces.emptyTitle')}
        emptyDescription={t('workspaces.emptyDesc')}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkActions={
          <>
            <button
              type="button"
              disabled={bulkMutation.isPending}
              onClick={() => void handleBulkStatus('activate')}
              className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
            >
              {t('common.bulkActivate')}
            </button>
            <button
              type="button"
              disabled={bulkMutation.isPending}
              onClick={() => void handleBulkStatus('suspend')}
              className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50"
            >
              {t('common.bulkSuspend')}
            </button>
            <button
              type="button"
              disabled={bulkMutation.isPending}
              onClick={() => setBulkDeleteOpen(true)}
              className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {t('common.bulkDelete')}
            </button>
          </>
        }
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
        title={t('workspaces.deleteTitle')}
        description={
          deleting ? t('workspaces.deleteConfirm', { name: deleting.name }) : ''
        }
        confirmLabel={t('workspaces.deleteButton')}
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleting(null)}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        title={t('common.bulkDeleteTitle', { count: selectedIds.length })}
        description={t('common.bulkDeleteDesc', { count: selectedIds.length })}
        confirmLabel={t('common.bulkDelete')}
        isLoading={bulkMutation.isPending}
        onConfirm={handleConfirmBulkDelete}
        onClose={() => setBulkDeleteOpen(false)}
      />
    </div>
  );
}
