"""Add optional asset categories to accounts."""

import sqlalchemy as sa

from alembic import op

revision = "d5e7f9a1b3c2"
down_revision = "a7b9c2d4e6f8"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("accounts", sa.Column("asset_category", sa.String(20), nullable=True))
    op.create_check_constraint(
        "accounts_asset_category_check",
        "accounts",
        "asset_category IS NULL OR "
        "(type = 'asset' AND "
        "asset_category IN ('cash', 'investments', 'retirement'))",
    )


def downgrade() -> None:
    op.drop_constraint("accounts_asset_category_check", "accounts", type_="check")
    op.drop_column("accounts", "asset_category")
