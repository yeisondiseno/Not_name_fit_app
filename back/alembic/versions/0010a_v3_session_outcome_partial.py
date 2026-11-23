"""v3 Slice 4 — session_outcome adds `partial` (TRD §6.11.2).

`ALTER TYPE ... ADD VALUE` runs outside the main migration transaction.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0010a_v3_session_outcome_partial"
down_revision: str | None = "0009_v3_walk_complementary_rest"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    with op.get_context().autocommit_block():
        op.execute("ALTER TYPE session_outcome ADD VALUE IF NOT EXISTS 'partial'")


def downgrade() -> None:
    # Enum value removal is not supported; downgrade handled in contract revision 0013.
    pass