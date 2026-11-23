from datetime import UTC, date
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    CoachMessage,
    CoachRole,
    CoachUsageDaily,
    RulesetStatus,
    RulesetVersion,
    UserProfile,
)
from app.modules.coach.domain.ports import LlmProvider
from app.modules.coach.fake_llm import FakeLlmProvider
from app.modules.coach.grounding import build_grounding_context
from app.modules.coach.prompts import CAP_MESSAGES, SYSTEM_PROMPT
from app.modules.safety.copy_substitution import substitute_safety_tokens
from app.shared.errors import AppError


class CoachCapError(AppError):
    def __init__(self, locale: str) -> None:
        lang = "en" if locale.startswith("en") else "es"
        super().__init__(CAP_MESSAGES[lang], code="coach_cap_reached")


class CoachService:
    def __init__(self, llm: LlmProvider | None = None) -> None:
        self.llm = llm or FakeLlmProvider()

    async def _get_cap(self, session: AsyncSession) -> int:
        row = await session.scalar(
            select(RulesetVersion).where(RulesetVersion.status == RulesetStatus.active)
        )
        return int(row.message_cap_per_day if row else 15)

    async def _increment_usage(self, session: AsyncSession, user_id: UUID) -> int:
        today = date.today()
        upsert = (
            insert(CoachUsageDaily)
            .values(user_id=user_id, date=today, message_count=1)
            .on_conflict_do_update(
                index_elements=["user_id", "date"],
                set_={"message_count": CoachUsageDaily.message_count + 1},
            )
            .returning(CoachUsageDaily.message_count)
        )
        result = await session.execute(upsert)
        count = result.scalar_one()
        return int(count)

    async def _current_usage(self, session: AsyncSession, user_id: UUID) -> int:
        today = date.today()
        row = await session.scalar(
            select(CoachUsageDaily).where(
                CoachUsageDaily.user_id == user_id,
                CoachUsageDaily.date == today,
            )
        )
        return int(row.message_count if row else 0)

    async def send_message(
        self,
        session: AsyncSession,
        user_id: UUID,
        content: str,
        locale: str,
    ) -> dict[str, Any]:
        cap = await self._get_cap(session)
        used = await self._current_usage(session, user_id)
        if used >= cap:
            raise CoachCapError(locale)

        grounding = await build_grounding_context(session, user_id, locale)
        lang = "en" if locale.startswith("en") else "es"
        system = f"{SYSTEM_PROMPT[lang]}\n\n{grounding}"

        user_msg = CoachMessage(user_id=user_id, role=CoachRole.user, content=content.strip())
        session.add(user_msg)
        await session.flush()

        assistant_text, tokens = await self.llm.complete(system, content.strip(), locale)
        profile = await session.get(UserProfile, user_id)
        region_code = profile.country if profile and profile.country else None
        assistant_text = substitute_safety_tokens(assistant_text, locale, region_code)
        assistant_msg = CoachMessage(
            user_id=user_id,
            role=CoachRole.assistant,
            content=assistant_text,
            tokens=tokens,
        )
        session.add(assistant_msg)
        new_count = await self._increment_usage(session, user_id)
        await session.commit()
        await session.refresh(assistant_msg)

        return {
            "message": message_to_dict(assistant_msg),
            "messages_remaining": max(0, cap - new_count),
            "cap_per_day": cap,
        }

    async def list_messages(
        self,
        session: AsyncSession,
        user_id: UUID,
        locale: str,
        limit: int = 50,
    ) -> dict[str, Any]:
        cap = await self._get_cap(session)
        used = await self._current_usage(session, user_id)
        rows = (
            await session.scalars(
                select(CoachMessage)
                .where(
                    CoachMessage.user_id == user_id,
                    CoachMessage.role.in_([CoachRole.user, CoachRole.assistant]),
                )
                .order_by(CoachMessage.created_at.asc())
                .limit(limit)
            )
        ).all()
        return {
            "messages": [message_to_dict(row) for row in rows],
            "messages_remaining": max(0, cap - used),
            "cap_per_day": cap,
        }


def message_to_dict(row: CoachMessage) -> dict[str, Any]:
    created = row.created_at
    if created.tzinfo is None:
        created = created.replace(tzinfo=UTC)
    return {
        "id": str(row.id),
        "role": row.role.value,
        "content": row.content,
        "created_at": created.isoformat(),
    }


coach_service = CoachService()
