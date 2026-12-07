import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Globe, LogOut, Mail, ShieldCheck, UserCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/auth/AuthProvider';
import { StatusBadge } from '@/components/crud/StatusBadge';
import { useToast } from '@/components/crud/ToastProvider';
import {
  UpdateProfileInputSchema,
  type UpdateProfileInput,
} from '@/contracts/auth';
import { useI18n } from '@/i18n/I18nProvider';

const TIMEZONES = [
  'Asia/Shanghai',
  'Asia/Tokyo',
  'America/Los_Angeles',
  'America/New_York',
  'Europe/London',
  'UTC',
];

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { notify } = useToast();
  const { locale, setLocale, t } = useI18n();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(UpdateProfileInputSchema),
    defaultValues: {
      name: user?.name ?? '',
      title: user?.title ?? '',
      timezone: user?.timezone ?? 'Asia/Shanghai',
      bio: user?.bio ?? '',
    },
  });

  useEffect(() => {
    if (!user) return;
    reset({
      name: user.name,
      title: user.title ?? '',
      timezone: user.timezone ?? 'Asia/Shanghai',
      bio: user.bio ?? '',
    });
  }, [user, reset]);

  if (!user) return null;

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  const onSubmit = async (values: UpdateProfileInput) => {
    setSubmitError(null);
    try {
      await updateProfile(values);
      notify(t('profile.toastSaved'));
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to update profile.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          {t('profile.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t('profile.description')}</p>
      </div>

      {/* Account Overview Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full object-cover ring-2 ring-slate-100"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-lg font-semibold text-white">
                {initials || <UserCircle2 className="h-8 w-8" />}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900">
                  {user.name}
                </h2>
                <StatusBadge
                  label={user.role.replace('_', ' ')}
                  tone="indigo"
                />
                <StatusBadge
                  label={
                    user.provider === 'google'
                      ? t('profile.providerGoogle')
                      : t('profile.providerEmail')
                  }
                  tone={user.provider === 'google' ? 'emerald' : 'slate'}
                />
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {user.email}
                </span>
                {user.title && (
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                    {user.title}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:self-center"
          >
            <LogOut className="h-4 w-4 text-slate-500" />
            {t('auth.signOut')}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Editable Profile Form */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            {t('profile.editSection')}
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-5 space-y-4"
          >
            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  {t('profile.fieldName')}
                </label>
                <input
                  id="profile-name"
                  type="text"
                  {...register('name')}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-sm font-medium text-slate-700"
                >
                  {t('profile.fieldEmail')}
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  disabled
                  className="mt-1 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-title"
                  className="block text-sm font-medium text-slate-700"
                >
                  {t('profile.fieldTitle')}
                </label>
                <input
                  id="profile-title"
                  type="text"
                  placeholder={t('profile.fieldTitlePlaceholder')}
                  {...register('title')}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-timezone"
                  className="block text-sm font-medium text-slate-700"
                >
                  {t('profile.fieldTimezone')}
                </label>
                <select
                  id="profile-timezone"
                  {...register('timezone')}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-slate-700"
              >
                {t('profile.fieldBio')}
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                placeholder={t('profile.fieldBioPlaceholder')}
                {...register('bio')}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
              />
              {errors.bio && (
                <p className="mt-1 text-xs text-rose-600">{errors.bio.message}</p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {isSubmitting ? t('common.saving') : t('common.saveChanges')}
              </button>
            </div>
          </form>
        </section>

        {/* Preferences Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">
              {t('profile.preferencesSection')}
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {t('profile.preferencesDesc')}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                locale === 'en'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => setLocale('zh')}
              aria-pressed={locale === 'zh'}
              className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                locale === 'zh'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              简体中文
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
