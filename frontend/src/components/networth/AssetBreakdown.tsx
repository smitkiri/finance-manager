import React from 'react';
import { Link } from 'react-router-dom';
import type { Account } from '../../types';
import { assetCategoryLabels } from './assetCategories';

interface AssetBreakdownProps {
  accounts: Account[];
  formatCurrency: (value: number) => string;
}

export const AssetBreakdown: React.FC<AssetBreakdownProps> = ({ accounts, formatCurrency }) => {
  const totals = { cash: 0, investments: 0, retirement: 0, uncategorized: 0 };
  const assets = accounts.filter((account) => account.type === 'asset');
  for (const account of assets) {
    totals[account.assetCategory ?? 'uncategorized'] += account.currentBalance ?? 0;
  }
  const hasUncategorized = assets.some((account) => !account.assetCategory);
  const categories = [
    ...Object.entries(assetCategoryLabels),
    ...(hasUncategorized ? [['uncategorized', 'Uncategorized']] : []),
  ];

  return (
    <section
      aria-label="Asset breakdown"
      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5"
    >
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
        Asset Breakdown
      </h3>
      <div
        className={`grid grid-cols-1 sm:grid-cols-3 ${hasUncategorized ? 'lg:grid-cols-4' : ''} gap-4`}
      >
        {categories.map(([category, label]) => (
          <div key={category} role="group" aria-label={label}>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white tabular-nums">
              {formatCurrency(totals[category as keyof typeof totals])}
            </p>
          </div>
        ))}
      </div>
      {hasUncategorized && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
          Assign asset categories in{' '}
          <Link
            to="/settings?section=accounts"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            account settings
          </Link>{' '}
          to complete your breakdown.
        </p>
      )}
    </section>
  );
};
