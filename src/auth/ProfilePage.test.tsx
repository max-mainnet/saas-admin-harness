import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ProfilePage } from '@/auth/ProfilePage';
import { renderWithProviders } from '@/test/test-utils';

describe('ProfilePage', () => {
  it('renders current user info and saves updated profile fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProfilePage />);

    expect(
      screen.getByRole('heading', { name: 'Personal Profile' }),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Admin')).toBeInTheDocument();

    const nameInput = screen.getByLabelText(/display name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Max Wu');

    const titleInput = screen.getByLabelText(/job title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Staff Frontend Engineer');

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(
      await screen.findByText('Profile updated successfully'),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Max Wu' })).toBeInTheDocument();
  });
});
