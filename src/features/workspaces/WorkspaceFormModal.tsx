import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormModal } from '@/components/crud/FormModal';
import {
  CreateWorkspaceInputSchema,
  type CreateWorkspaceInput,
  type Workspace,
} from '@/contracts/workspace';
import { useI18n } from '@/i18n/I18nProvider';

export interface WorkspaceFormModalProps {
  open: boolean;
  workspace: Workspace | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (values: CreateWorkspaceInput) => void;
}

const DEFAULT_VALUES: CreateWorkspaceInput = {
  name: '',
  slug: '',
  plan: 'pro',
  status: 'active',
  seatLimit: 25,
  ownerEmail: '',
};

export function WorkspaceFormModal({
  open,
  workspace,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: WorkspaceFormModalProps) {
  const { t } = useI18n();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateWorkspaceInput>({
    resolver: zodResolver(CreateWorkspaceInputSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!open) return;
    if (workspace) {
      reset({
        name: workspace.name,
        slug: workspace.slug,
        plan: workspace.plan,
        status: workspace.status,
        seatLimit: workspace.seatLimit,
        ownerEmail: workspace.ownerEmail,
      });
    } else {
      reset(DEFAULT_VALUES);
    }
  }, [open, workspace, reset]);

  return (
    <FormModal
      open={open}
      title={workspace ? t('workspaces.editTitle') : t('workspaces.createTitle')}
      description={
        workspace ? t('workspaces.editDesc') : t('workspaces.createDesc')
      }
      submitLabel={
        workspace ? t('common.saveChanges') : t('workspaces.createTitle')
      }
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
      onClose={onClose}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="ws-name"
            className="block text-sm font-medium text-slate-700"
          >
            {t('workspaces.fieldName')}
          </label>
          <input
            id="ws-name"
            type="text"
            placeholder="e.g. Horizon Labs"
            {...register('name')}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="ws-slug"
            className="block text-sm font-medium text-slate-700"
          >
            {t('workspaces.fieldSlug')}
          </label>
          <input
            id="ws-slug"
            type="text"
            placeholder="horizon-labs"
            {...register('slug')}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          />
          {errors.slug && (
            <p className="mt-1 text-xs text-rose-600">{errors.slug.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="ws-seat-limit"
            className="block text-sm font-medium text-slate-700"
          >
            {t('workspaces.fieldSeatLimit')}
          </label>
          <input
            id="ws-seat-limit"
            type="number"
            min={1}
            {...register('seatLimit', { valueAsNumber: true })}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          />
          {errors.seatLimit && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.seatLimit.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="ws-plan"
            className="block text-sm font-medium text-slate-700"
          >
            {t('workspaces.fieldPlan')}
          </label>
          <select
            id="ws-plan"
            {...register('plan')}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="free">{t('workspaces.plan.free')}</option>
            <option value="pro">{t('workspaces.plan.pro')}</option>
            <option value="enterprise">{t('workspaces.plan.enterprise')}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="ws-status"
            className="block text-sm font-medium text-slate-700"
          >
            {t('workspaces.fieldStatus')}
          </label>
          <select
            id="ws-status"
            {...register('status')}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="active">{t('workspaces.status.active')}</option>
            <option value="trial">{t('workspaces.status.trial')}</option>
            <option value="suspended">{t('workspaces.status.suspended')}</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="ws-owner-email"
            className="block text-sm font-medium text-slate-700"
          >
            {t('workspaces.fieldOwnerEmail')}
          </label>
          <input
            id="ws-owner-email"
            type="email"
            placeholder="owner@company.com"
            {...register('ownerEmail')}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
          />
          {errors.ownerEmail && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.ownerEmail.message}
            </p>
          )}
        </div>
      </div>
    </FormModal>
  );
}
