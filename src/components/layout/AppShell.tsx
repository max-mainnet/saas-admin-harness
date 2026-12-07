import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  FlaskConical,
  Globe,
  Layers,
  LogOut,
  RotateCcw,
  UserCircle2,
  Users,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthProvider';
import { useToast } from '@/components/crud/ToastProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { mockDb } from '@/mocks/db';

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const { locale, setLocale, t } = useI18n();
  const isMockEnabled = import.meta.env.VITE_USE_MOCK !== 'false';
  const [controls, setControls] = useState(() => mockDb.getControls());

  const navItems = [
    { to: '/workspaces', label: t('nav.workspaces'), icon: Building2 },
    { to: '/members', label: t('nav.members'), icon: Users },
    { to: '/profile', label: t('nav.profile'), icon: UserCircle2 },
  ];

  const handleToggleLatency = () => {
    const next = mockDb.updateControls({
      latencyMs: controls.latencyMs === 0 ? 500 : 0,
    });
    setControls(next);
  };

  const handleToggleError = () => {
    const next = mockDb.updateControls({
      forceError: !controls.forceError,
    });
    setControls(next);
    void queryClient.invalidateQueries();
  };

  const handleResetMock = () => {
    mockDb.reset();
    setControls(mockDb.getControls());
    void queryClient.invalidateQueries();
    notify(t('mock.resetToast'));
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-15 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-900">
              TenantOps
            </div>
            <div className="text-[11px] text-slate-500">{t('app.subtitle')}</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-slate-200 p-4 text-xs text-slate-500">
          {user && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-2">
              <NavLink
                to="/profile"
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md hover:opacity-80"
              >
                {user.avatarUrl && (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                  />
                )}
                <div className="min-w-0">
                  <div className="truncate font-medium text-slate-900">
                    {user.name}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {user.email}
                  </div>
                </div>
              </NavLink>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
                aria-label={t('auth.signOut')}
                title={t('auth.signOut')}
                className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div>
            <div className="font-medium text-slate-700">{t('app.apiMode')}</div>
            <div className="mt-1 flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  isMockEnabled ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
              <span>
                {isMockEnabled ? t('app.apiModeMock') : t('app.apiModeLive')}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-15 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="text-sm font-medium text-slate-500">
            {t('app.headerTitle')}
          </div>

          <div className="flex items-center gap-2">
            {isMockEnabled && (
              <>
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-600/20">
                  <FlaskConical className="h-3.5 w-3.5" />
                  {t('mock.controls')}
                </span>
                <button
                  type="button"
                  onClick={handleToggleLatency}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                    controls.latencyMs > 0
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t('mock.latency', { ms: controls.latencyMs })}
                </button>
                <button
                  type="button"
                  onClick={handleToggleError}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                    controls.forceError
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {controls.forceError ? t('mock.errorOn') : t('mock.errorOff')}
                </button>
                <button
                  type="button"
                  onClick={handleResetMock}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t('mock.resetSeed')}
                </button>
              </>
            )}

            <div
              className="ml-1 inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                  locale === 'en'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale('zh')}
                aria-pressed={locale === 'zh'}
                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                  locale === 'zh'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                中文
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
