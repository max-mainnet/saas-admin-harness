import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/test-utils';
import { WorkspacesPage } from './WorkspacesPage';

describe('WorkspacesPage CRUD', () => {
  it('lists seeded workspaces and supports search + plan filter', async () => {
    const user = userEvent.setup();
    renderWithProviders(<WorkspacesPage />);

    expect(await screen.findByText('Solstice Energy')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(
      /search by name, slug, or owner/i,
    );
    await user.type(searchInput, 'Lumina');

    expect(await screen.findByText('Lumina Health')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Solstice Energy')).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /reset/i }));
    await user.selectOptions(screen.getByLabelText('Plans'), 'free');

    expect(await screen.findByText('Orbit Education')).toBeInTheDocument();
    expect(screen.queryByText('Solstice Energy')).not.toBeInTheDocument();
  });

  it('validates form, creates, edits, and deletes a workspace', async () => {
    const user = userEvent.setup();
    renderWithProviders(<WorkspacesPage />);

    expect(await screen.findByText('Solstice Energy')).toBeInTheDocument();

    // Open create modal and trigger validation errors
    await user.click(screen.getByRole('button', { name: /new workspace/i }));
    const createDialog = screen.getByRole('dialog');
    await user.click(
      within(createDialog).getByRole('button', { name: /^create workspace$/i }),
    );
    expect(
      await within(createDialog).findByText(
        /workspace name must be at least 2 characters/i,
      ),
    ).toBeInTheDocument();

    // Fill valid values and create
    await user.type(
      within(createDialog).getByLabelText(/workspace name/i),
      'Aurora Labs',
    );
    await user.type(within(createDialog).getByLabelText(/slug/i), 'aurora-labs');
    await user.clear(within(createDialog).getByLabelText(/seat limit/i));
    await user.type(within(createDialog).getByLabelText(/seat limit/i), '60');
    await user.type(
      within(createDialog).getByLabelText(/owner email/i),
      'ops@auroralabs.ai',
    );
    await user.click(
      within(createDialog).getByRole('button', { name: /^create workspace$/i }),
    );

    expect(await screen.findByText('Aurora Labs')).toBeInTheDocument();

    // Edit newly created workspace
    await user.click(screen.getByRole('button', { name: /edit aurora labs/i }));
    const editDialog = screen.getByRole('dialog');
    const nameInput = within(editDialog).getByLabelText(/workspace name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Aurora AI Labs');
    await user.click(
      within(editDialog).getByRole('button', { name: /save changes/i }),
    );

    expect(await screen.findByText('Aurora AI Labs')).toBeInTheDocument();

    // Delete workspace
    await user.click(
      screen.getByRole('button', { name: /delete aurora ai labs/i }),
    );
    const deleteDialog = screen.getByRole('dialog');
    await user.click(
      within(deleteDialog).getByRole('button', { name: /delete workspace/i }),
    );

    await waitFor(() => {
      expect(screen.queryByText('Aurora AI Labs')).not.toBeInTheDocument();
    });
  });
});
