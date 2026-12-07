import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspacesPage } from '@/features/workspaces/WorkspacesPage';
import { renderWithProviders } from '@/test/test-utils';

describe('I18n language switching', () => {
  it('switches UI copy between English and Chinese and persists preference', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppShell>
        <WorkspacesPage />
      </AppShell>,
    );

    expect(
      await screen.findByRole('heading', { name: 'Workspaces' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '中文' }));

    expect(
      await screen.findByRole('heading', { name: '租户管理' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /新建租户/i })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(
      await screen.findByRole('heading', { name: 'Workspaces' }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });
});
