import { expect, test } from '@playwright/test';

test('end-to-end login and CRUD smoke test across Workspaces and Members', async ({
  page,
}) => {
  await page.goto('/');

  // Unauthenticated users land on /login
  await expect(page).toHaveURL(/\/login/);
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(
    page.getByRole('heading', { name: 'Workspaces' }),
  ).toBeVisible();
  await expect(page.getByText('Solstice Energy')).toBeVisible();

  // Create a workspace
  await page.getByRole('button', { name: 'New Workspace' }).click();
  await page.getByLabel('Workspace Name').fill('Playwright Corp');
  await page.getByLabel('Slug').fill('playwright-corp');
  await page.getByLabel('Seat Limit').fill('80');
  await page.getByLabel('Owner Email').fill('admin@playwright.dev');
  await page.getByRole('button', { name: 'Create Workspace' }).click();

  await expect(page.getByText('Playwright Corp')).toBeVisible();

  // Navigate to Members and invite a member into the new workspace
  await page.getByRole('link', { name: 'Members' }).click();
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible();

  await page.getByRole('button', { name: 'Invite Member' }).click();
  await page.getByLabel('Full Name').fill('Taylor Swift-QA');
  await page.getByLabel('Email Address').fill('taylor@playwright.dev');
  await page
    .getByLabel('Workspace')
    .selectOption({ label: 'Playwright Corp' });
  await page.getByRole('button', { name: 'Invite Member', exact: true }).click();

  await expect(page.getByText('Taylor Swift-QA')).toBeVisible();
});
