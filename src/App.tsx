import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '@/components/crud/ToastProvider';
import { AppShell } from '@/components/layout/AppShell';
import { MembersPage } from '@/features/members/MembersPage';
import { WorkspacesPage } from '@/features/workspaces/WorkspacesPage';
import { I18nProvider } from '@/i18n/I18nProvider';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 10_000,
    },
  },
});

export function App() {
  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <BrowserRouter>
            <AppShell>
              <Routes>
                <Route
                  path="/"
                  element={<Navigate to="/workspaces" replace />}
                />
                <Route path="/workspaces" element={<WorkspacesPage />} />
                <Route path="/members" element={<MembersPage />} />
                <Route
                  path="*"
                  element={<Navigate to="/workspaces" replace />}
                />
              </Routes>
            </AppShell>
          </BrowserRouter>
        </ToastProvider>
      </QueryClientProvider>
    </I18nProvider>
  );
}
