import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthPage } from '@/auth/AuthPage';
import { renderWithProviders } from '@/test/test-utils';

describe('AuthPage login and 3-step registration', () => {
  it('signs in with email and password and redirects to workspaces', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/workspaces" element={<h1>Console Dashboard</h1>} />
      </Routes>,
      { initialEntries: ['/login'], user: null },
    );

    expect(
      screen.getByRole('heading', { name: 'Welcome Back' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      await screen.findByRole('heading', { name: 'Console Dashboard' }),
    ).toBeInTheDocument();
  });

  it('completes the 3-step email registration flow', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/workspaces" element={<h1>Console Dashboard</h1>} />
      </Routes>,
      { initialEntries: ['/register'], user: null },
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      'newadmin@acme.io',
    );
    await user.click(
      screen.getByRole('button', { name: /get verification code/i }),
    );

    expect(await screen.findByLabelText(/display name/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/display name/i), 'Alex Mercer');
    await user.type(screen.getByLabelText(/password/i), 'secret123');
    await user.click(
      screen.getByRole('button', { name: /complete registration/i }),
    );

    expect(
      await screen.findByRole('heading', { name: 'Account Ready' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /enter console/i }));
    expect(
      await screen.findByRole('heading', { name: 'Console Dashboard' }),
    ).toBeInTheDocument();
  });
});
