import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/crud/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/components/crud/DataTable';
import { FilterBar } from '@/components/crud/FilterBar';
import { StatusBadge, type BadgeTone } from '@/components/crud/StatusBadge';
import { useToast } from '@/components/crud/ToastProvider';
import type { SortOrder } from '@/contracts/common';
import type {
  CreateMemberInput,
  Member,
  MemberRole,
  MemberSortField,
  MemberStatus,
} from '@/contracts/member';
import { useI18n } from '@/i18n/I18nProvider';
import {
  useBulkMembersMutation,
  useCreateMemberMutation,
  useDeleteMemberMutation,
  useMembersQuery,
  useUpdateMemberMutation,
  useWorkspaceOptionsQuery,
} from './hooks';
import { MemberFormModal } from './MemberFormModal';

const ROLE_TONE: Record<MemberRole, BadgeTone> = {
  owner: 'indigo',
  admin: 'sky',
  member: 'slate',
};

const STATUS_TONE: Record<MemberStatus, BadgeTone> = {
  active: 'emerald',
  invited: 'amber',
  disabled: 'rose',
};

export function MembersPage() {
  const { notify } = useToast();
  const { t } = useI18n();

  const [searchParams, setSearchParams] = useSearchParams();
  const workspaceId = searchParams.get('workspaceId') ?? '';

  const setWorkspaceId = (nextId: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextId) {
        next.set('workspaceId', nextId);
      } else {
        next.delete('workspaceId');
      }
      return next;
    });
  };

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<MemberRole | ''>('');
  const [status, setStatus] = useState<MemberStatus | ''>('');
  const [sortBy, setSortBy] = useState<MemberSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState<Member | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const query = useMembersQuery({
    page,
    pageSize: 8,
    search: search.trim() || undefined,
    workspaceId: workspaceId || undefined,
    role: role || undefined,
    status: status || undefined,
    sortBy,
    sortOrder,
  });

  const workspacesQuery = useWorkspaceOptionsQuery();
  const workspaces = workspacesQuery.data ?? [];

  const createMutation = useCreateMemberMutation();
  const updateMutation = useUpdateMemberMutation();
  const deleteMutation = useDeleteMemberMutation();
  const bulkMutation = useBulkMembersMutation();

  const handleSortChange = (field: string) => {
    const nextField = field as MemberSortField;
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

  const handleOpenEdit = (member: Member) => {
    setEditing(member);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (values: CreateMemberInput) => {
    setFormError(null);
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, input: values });
        notify(t('members.toastUpdated', { name: values.name }));
      } else {
        await createMutation.mutateAsync(values);
        notify(t('members.toastCreated', { name: values.name }));
      }
      setModalOpen(false);
      setEditing(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save member.',
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      notify(t('members.toastDeleted', { name: deleting.name }));
      setSelectedIds((prev) => prev.filter((id) => id !== deleting.id));
      setDeleting(null);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to remove member.',
        'error',
      );
    }
  };

  const handleBulkStatus = async (action: 'activate' | 'disable') => {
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

  const columns: DataTableColumn<Member>[] = useMemo(
    () => [
      {
        key: 'name',
        header: t('members.colMember'),
        sortKey: 'name',
        render: (row) => (
          <div>
            <div className="font-medium text-slate-900">{row.name}</div>
            <div className="text-xs text-slate-500">{row.email}</div>
          </div>
        ),
      },
      {
        key: 'workspaceName',
        header: t('members.colWorkspace'),
        render: (row) => (
          <span className="font-medium text-slate-700">{row.workspaceName}</span>
        ),
      },
      {
        key: 'role',
        header: t('members.colRole'),
        sortKey: 'role',
        render: (row) => (
          <StatusBadge
            label={t(`members.role.${row.role}`)}
            tone={ROLE_TONE[row.role]}
          />
        ),
      },
      {
        key: 'status',
        header: t('members.colStatus'),
        render: (row) => (
          <StatusBadge
            label={t(`members.status.${row.status}`)}
            tone={STATUS_TONE[row.status]}
          />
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
              aria-label={`Remove ${row.name}`}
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

  const hasActiveFilters = Boolean(search || workspaceId || role || status);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          {t('members.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t('members.description')}</p>
      </div>

      <FilterBar
        search={search}
        searchPlaceholder={t('members.searchPlaceholder')}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        filters={[
          {
            id: 'workspace',
            label: t('members.filterWorkspaces'),
            value: workspaceId,
            options: workspaces.map((ws) => ({ label: ws.name, value: ws.id })),
            onChange: (val) => {
              setWorkspaceId(val);
              setPage(1);
            },
          },
          {
            id: 'role',
            label: t('members.filterRoles'),
            value: role,
            options: [
              { label: t('members.role.owner'), value: 'owner' },
              { label: t('members.role.admin'), value: 'admin' },
              { label: t('members.role.member'), value: 'member' },
            ],
            onChange: (val) => {
              setRole(val as MemberRole | '');
              setPage(1);
            },
          },
          {
            id: 'status',
            label: t('members.filterStatuses'),
            value: status,
            options: [
              { label: t('members.status.active'), value: 'active' },
              { label: t('members.status.invited'), value: 'invited' },
              { label: t('members.status.disabled'), value: 'disabled' },
            ],
            onChange: (val) => {
              setStatus(val as MemberStatus | '');
              setPage(1);
            },
          },
        ]}
        hasActiveFilters={hasActiveFilters}
        onReset={() => {
          setSearch('');
          setWorkspaceId('');
          setRole('');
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
            {t('members.newButton')}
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
        emptyTitle={t('members.emptyTitle')}
        emptyDescription={t('members.emptyDesc')}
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
              onClick={() => void handleBulkStatus('disable')}
              className="rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50"
            >
              {t('common.bulkDisable')}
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

      <MemberFormModal
        open={modalOpen}
        member={editing}
        workspaces={workspaces}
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
        title={t('members.deleteTitle')}
        description={
          deleting
            ? t('members.deleteConfirm', {
                name: deleting.name,
                email: deleting.email,
                workspaceName: deleting.workspaceName,
              })
            : ''
        }
        confirmLabel={t('members.deleteButton')}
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
