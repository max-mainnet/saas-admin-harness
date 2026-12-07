import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/test-utils';
import { MembersPage } from './MembersPage';

describe('MembersPage CRUD', () => {
  it('filters members by role and performs create, edit, and delete', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MembersPage />);

    expect(await screen.findByText('Liam Brooks')).toBeInTheDocument();

    // Filter by role
    await user.selectOptions(screen.getByLabelText('Roles'), 'admin');
    expect(await screen.findByText('Kenji Sato')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Liam Brooks')).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /reset/i }));

    // Invite (create) a member
    await user.click(screen.getByRole('button', { name: /invite member/i }));
    const inviteDialog = screen.getByRole('dialog');
    await user.type(within(inviteDialog).getByLabelText(/full name/i), 'Maya Lin');
    await user.type(
      within(inviteDialog).getByLabelText(/email address/i),
      'maya@acme.io',
    );
    await user.selectOptions(
      within(inviteDialog).getByLabelText(/workspace/i),
      'ws_01',
    );
    await user.selectOptions(within(inviteDialog).getByLabelText(/role/i), 'admin');
    await user.click(
      within(inviteDialog).getByRole('button', { name: /^invite member$/i }),
    );

    expect(await screen.findByText('Maya Lin')).toBeInTheDocument();

    // Edit member
    await user.click(screen.getByRole('button', { name: /edit maya lin/i }));
    const editDialog = screen.getByRole('dialog');
    const nameInput = within(editDialog).getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Maya Lin-Chen');
    await user.click(
      within(editDialog).getByRole('button', { name: /save changes/i }),
    );

    expect(await screen.findByText('Maya Lin-Chen')).toBeInTheDocument();

    // Remove (delete) member
    await user.click(
      screen.getByRole('button', { name: /remove maya lin-chen/i }),
    );
    const deleteDialog = screen.getByRole('dialog');
    await user.click(
      within(deleteDialog).getByRole('button', { name: /remove member/i }),
    );

    await waitFor(() => {
      expect(screen.queryByText('Maya Lin-Chen')).not.toBeInTheDocument();
    });
  });

  it('supports selecting multiple members and performing bulk delete', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MembersPage />);

    expect(await screen.findByText('Lucas Weber')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: /select row mem_14/i }));
    await user.click(screen.getByRole('checkbox', { name: /select row mem_13/i }));

    expect(screen.getByText('2 selected')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete selected/i }));
    const confirmDialog = screen.getByRole('dialog');
    await user.click(
      within(confirmDialog).getByRole('button', { name: /delete selected/i }),
    );

    await waitFor(() => {
      expect(screen.queryByText('Lucas Weber')).not.toBeInTheDocument();
      expect(screen.queryByText('Noah Patel')).not.toBeInTheDocument();
    });
  });
});
