#!/usr/bin/env python3
"""Publish a new ruleset version (Step 84)."""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path

from sqlalchemy import select, update

from app.db.models import RulesetStatus, RulesetVersion
from app.db.session import SessionLocal


def checksum(payload: dict) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


async def publish(ruleset_path: Path, *, activate: bool) -> None:
    payload = json.loads(ruleset_path.read_text(encoding="utf-8"))
    version = str(payload["version"])
    digest = checksum(payload)

    async with SessionLocal() as session:
        existing = await session.get(RulesetVersion, version)
        if existing is not None:
            raise SystemExit(f"Ruleset version {version} already exists")

        if activate:
            await session.execute(
                update(RulesetVersion)
                .where(RulesetVersion.status == RulesetStatus.active)
                .values(status=RulesetStatus.archived)
            )

        row = RulesetVersion(
            version=version,
            status=RulesetStatus.active if activate else RulesetStatus.draft,
            weights=payload["weights"],
            thresholds=payload["thresholds"],
            band_texts=payload["band_texts"],
            message_cap_per_day=int(payload.get("message_cap_per_day", 5)),
            checksum=digest,
            factor_params=payload.get("factor_params", {}),
            activated_at=datetime.now(UTC) if activate else None,
        )
        session.add(row)
        await session.commit()
        print(f"Published ruleset {version} checksum={digest[:12]}… active={activate}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Publish ruleset_versions row from JSON file")
    parser.add_argument(
        "--file",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "rulesets" / "recovery_ruleset.json",
    )
    parser.add_argument("--activate", action="store_true", help="Archive current active and activate new")
    args = parser.parse_args()
    asyncio.run(publish(args.file, activate=args.activate))


if __name__ == "__main__":
    main()
