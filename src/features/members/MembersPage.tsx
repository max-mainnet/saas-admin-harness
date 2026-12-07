import { useMemo, useState } from 'react';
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
import {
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

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [workspaceId, setWorkspaceId] = useState('');
  const [role, setRole] = useState<MemberRole | ''>('');
  const [status, setStatus] = useState<MemberStatus | ''>('');
  const [sortBy, setSortBy] = useState<MemberSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState<Member | null>(null);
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
        notify(`Updated member "${values.name}"`);
      } else {
        await createMutation.mutateAsync(values);
        notify(`Invited member "${values.name}"`);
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
      notify(`Removed member "${deleting.name}"`);
      setDeleting(null);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Failed to remove member.',
        'error',
      );
    }
  };

  const columns: DataTableColumn<Member>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Member',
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
        header: 'Workspace',
        render: (row) => (
          <span className="font-medium text-slate-700">{row.workspaceName}</span>
        ),
      },
      {
        key: 'role',
        header: 'Role',
        sortKey: 'role',
        render: (row) => (
          <StatusBadge label={row.role} tone={ROLE_TONE[row.role]} />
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
              aria-label={`Remove ${row.name}`}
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

  const hasActiveFilters = Boolean(search || workspaceId || role || status);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Members
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage user access, roles, and workspace memberships across tenants.
        </p>
      </div>

      <FilterBar
        search={search}
        searchPlaceholder="Search by name, email, or workspace..."
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        filters={[
          {
            id: 'workspace',
            label: 'Workspaces',
            value: workspaceId,
            options: workspaces.map((ws) => ({ label: ws.name, value: ws.id })),
            onChange: (val) => {
              setWorkspaceId(val);
              setPage(1);
            },
          },
          {
            id: 'role',
            label: 'Roles',
            value: role,
            options: [
              { label: 'Owner', value: 'owner' },
              { label: 'Admin', value: 'admin' },
              { label: 'Member', value: 'member' },
            ],
            onChange: (val) => {
              setRole(val as MemberRole | '');
              setPage(1);
            },
          },
          {
            id: 'status',
            label: 'Statuses',
            value: status,
            options: [
              { label: 'Active', value: 'active' },
              { label: 'Invited', value: 'invited' },
              { label: 'Disabled', value: 'disabled' },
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
            Invite Member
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
        emptyTitle="No members found"
        emptyDescription="Invite a new member or clear your current filters."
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
        title="Remove member"
        description={
          deleting
            ? `Are you sure you want to remove "${deleting.name}" (${deleting.email}) from ${deleting.workspaceName}?`
            : ''
        }
        confirmLabel="Remove Member"
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
