import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormModal } from '@/components/crud/FormModal';
import {
  CreateMemberInputSchema,
  type CreateMemberInput,
  type Member,
} from '@/contracts/member';
import type { Workspace } from '@/contracts/workspace';
import { useI18n } from '@/i18n/I18nProvider';

export interface MemberFormModalProps {
  open: boolean;
  member: Member | null;
  workspaces: Workspace[];
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (values: CreateMemberInput) => void;
}

export function MemberFormModal({
  open,
  member,
  workspaces,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: MemberFormModalProps) {
  const { t } = useI18n();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateMemberInput>({
    resolver: zodResolver(CreateMemberInputSchema),
    defaultValues: {
      name: '',
      email: '',
      workspaceId: workspaces[0]?.id ?? '',
      role: 'member',
      status: 'invited',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (member) {
      reset({
        name: member.name,
        email: member.email,
        workspaceId: member.workspaceId,
        role: member.role,
        status: member.status,
      });
    } else {
      reset({
        name: '',
        email: '',
        workspaceId: workspaces[0]?.id ?? '',
        role: 'member',
        status: 'invited',
      });
    }
  }, [open, member, workspaces, reset]);

  return (
    <FormModal
      open={open}
      title={member ? t('members.editTitle') : t('members.createTitle')}
      description={member ? t('members.editDesc') : t('members.createDesc')}
      submitLabel={member ? t('common.saveChanges') : t('members.createTitle')}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
      onClose={onClose}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="member-name"
            className="block text-sm font-medium text-slate-700"
          >
            {t('members.fieldName')}
          </label>
          <input
            id="member-name"
            type="text"
            placeholder="e.g. Jordan Lee"
            {...register('name')}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="member-email"
            className="block text-sm font-medium text-slate-700"
          >
            {t('members.fieldEmail')}
          </label>
          <input
            id="member-email"
            type="email"
            placeholder="jordan@company.com"
            {...register('email')}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="member-workspace"
            className="block text-sm font-medium text-slate-700"
          >
            {t('members.fieldWorkspace')}
          </label>
          <select
            id="member-workspace"
            {...register('workspaceId')}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="">{t('members.fieldWorkspacePlaceholder')}</option>
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name}
              </option>
            ))}
          </select>
          {errors.workspaceId && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.workspaceId.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="member-role"
            className="block text-sm font-medium text-slate-700"
          >
            {t('members.fieldRole')}
          </label>
          <select
            id="member-role"
            {...register('role')}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="owner">{t('members.role.owner')}</option>
            <option value="admin">{t('members.role.admin')}</option>
            <option value="member">{t('members.role.member')}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="member-status"
            className="block text-sm font-medium text-slate-700"
          >
            {t('members.fieldStatus')}
          </label>
          <select
            id="member-status"
            {...register('status')}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="active">{t('members.status.active')}</option>
            <option value="invited">{t('members.status.invited')}</option>
            <option value="disabled">{t('members.status.disabled')}</option>
          </select>
        </div>
      </div>
    </FormModal>
  );
}
