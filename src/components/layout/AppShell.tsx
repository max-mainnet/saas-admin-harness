import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  FlaskConical,
  Layers,
  RotateCcw,
  Users,
} from 'lucide-react';
import { mockDb } from '@/mocks/db';
import { useToast } from '@/components/crud/ToastProvider';

const NAV_ITEMS = [
  { to: '/workspaces', label: 'Workspaces', icon: Building2 },
  { to: '/members', label: 'Members', icon: Users },
];

export function AppShell({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const isMockEnabled = import.meta.env.VITE_USE_MOCK !== 'false';
  const [controls, setControls] = useState(() => mockDb.getControls());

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
    notify('Mock database restored to seed data');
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
            <div className="text-[11px] text-slate-500">SaaS Admin Console</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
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

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          <div className="font-medium text-slate-700">API Mode</div>
          <div className="mt-1 flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isMockEnabled ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            <span>{isMockEnabled ? 'MSW Mock API' : 'Live Backend API'}</span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-15 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="text-sm font-medium text-slate-500">
            Contract-First React SaaS Console
          </div>

          {isMockEnabled && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-600/20">
                <FlaskConical className="h-3.5 w-3.5" />
                Mock Controls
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
                Latency: {controls.latencyMs}ms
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
                {controls.forceError ? '500 Error: ON' : '500 Error: OFF'}
              </button>
              <button
                type="button"
                onClick={handleResetMock}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Seed
              </button>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
