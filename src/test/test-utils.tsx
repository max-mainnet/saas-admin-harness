import type { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '@/auth/AuthProvider';
import { ToastProvider } from '@/components/crud/ToastProvider';
import type { AuthUser } from '@/contracts/auth';
import { I18nProvider, type Locale } from '@/i18n/I18nProvider';

const DEFAULT_TEST_USER: AuthUser = {
  id: 'usr_test_01',
  name: 'Test Admin',
  email: 'admin@tenantops.io',
  role: 'super_admin',
};

export function renderWithProviders(
  ui: ReactElement,
  {
    initialEntries = ['/'],
    locale = 'en',
    user = DEFAULT_TEST_USER,
  }: {
    initialEntries?: string[];
    locale?: Locale;
    user?: AuthUser | null;
  } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <I18nProvider initialLocale={locale}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider initialUser={user}>
            <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </I18nProvider>,
  );
}
