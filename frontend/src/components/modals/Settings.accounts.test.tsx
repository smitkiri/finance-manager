import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Settings } from './Settings';

// Exercise Settings and ApiClient together; only replace the HTTP boundary.
afterEach(() => vi.unstubAllGlobals());

test('creates an asset with a category, recategorizes it, then clears the category when converted to a liability', async () => {
  let accounts: Record<string, unknown>[] = [];
  vi.stubGlobal('fetch', async (_url: string, options?: RequestInit) => {
    if (options?.method === 'POST') {
      const body = JSON.parse(options.body as string);
      accounts = [body];
      return new Response(JSON.stringify(body));
    }
    if (options?.method === 'PUT') {
      accounts = [{ ...accounts[0], ...JSON.parse(options.body as string) }];
      return new Response(JSON.stringify(accounts[0]));
    }
    return new Response(JSON.stringify(accounts));
  });
  const noop = () => {};
  render(
    <MemoryRouter initialEntries={['/settings?section=accounts']}>
      <Settings
        asPage
        categories={[]}
        expenses={[]}
        sources={[]}
        users={[{ id: 'u1', name: 'Alice', createdAt: '2026-12-05T00:00:00Z' }]}
        onAddCategory={noop}
        onDeleteCategory={noop}
        onUpdateCategory={noop}
        onRefreshData={noop}
        onExportCSV={noop}
        onUpdateSource={noop}
      />
    </MemoryRouter>
  );
  const user = userEvent.setup();
  await user.type(
    screen.getByPlaceholderText('Account name (e.g. Chase Checking, Mortgage)'),
    'Savings'
  );
  await user.selectOptions(screen.getByLabelText('Asset category'), 'cash');
  await user.click(screen.getByRole('button', { name: 'Add Account' }));
  expect(await screen.findByText('Cash', { selector: 'span' })).toBeInTheDocument();
  expect(accounts[0].assetCategory).toBe('cash');
  await user.click(screen.getByTitle('Edit account'));
  await user.selectOptions(screen.getAllByLabelText('Asset category')[1], 'retirement');
  await user.click(screen.getByTitle('Save'));
  await waitFor(() => expect(accounts[0].assetCategory).toBe('retirement'));
  await user.click(screen.getByTitle('Edit account'));
  await user.click(screen.getAllByRole('button', { name: 'Liability' })[1]);
  await user.click(screen.getByTitle('Save'));
  await waitFor(() => expect(accounts[0].assetCategory).toBeNull());
  expect(accounts[0].type).toBe('liability');
});
