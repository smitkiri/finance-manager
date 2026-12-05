import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, within } from '@testing-library/react';
import type { Account } from '../../types';
import { AssetBreakdown } from './AssetBreakdown';

const account = (id: string, balance?: number, category?: string, type = 'asset') =>
  ({
    id,
    name: id,
    userId: 'u1',
    type,
    currentBalance: balance,
    assetCategory: category,
  }) as Account;
const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

test('totals each asset category while excluding liabilities and retaining uncategorized assets', () => {
  render(
    <AssetBreakdown
      accounts={[
        account('checking', 100, 'cash'),
        account('savings', 250, 'cash'),
        account('brokerage', 500, 'investments'),
        account('ira', 900, 'retirement'),
        account('legacy', 75),
        account('empty', undefined, 'cash'),
        account('loan', 9999, undefined, 'liability'),
      ]}
      formatCurrency={formatCurrency}
    />,
    { wrapper: MemoryRouter }
  );
  for (const [category, total] of [
    ['Cash', '$350.00'],
    ['Investments', '$500.00'],
    ['Retirement', '$900.00'],
    ['Uncategorized', '$75.00'],
  ]) {
    expect(
      within(screen.getByRole('group', { name: category })).getByText(total)
    ).toBeInTheDocument();
  }
  expect(screen.queryByText('$9999.00')).not.toBeInTheDocument();
});

test('shows zero totals for an empty selection and updates when the selected accounts change', () => {
  const { rerender } = render(<AssetBreakdown accounts={[]} formatCurrency={formatCurrency} />);
  expect(screen.getAllByText('$0.00')).toHaveLength(3);
  expect(screen.queryByRole('group', { name: 'Uncategorized' })).not.toBeInTheDocument();
  rerender(
    <AssetBreakdown accounts={[account('cash', 20, 'cash')]} formatCurrency={formatCurrency} />
  );
  expect(
    within(screen.getByRole('group', { name: 'Cash' })).getByText('$20.00')
  ).toBeInTheDocument();
});
