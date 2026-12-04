"""Login codes go by email outside development, and only to one bare address."""

from __future__ import annotations

import io
import json
from urllib.request import Request

import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.db.models import LocaleCode
from app.modules.auth import email
from app.modules.auth.service import AuthService, normalize_identifier
from app.modules.coach.rate_limit import auth_rate_limiter, check_auth_rate
from app.shared.errors import ValidationError


@pytest.mark.parametrize(
    ("locale", "subject"),
    [(LocaleCode.es, "es tu código de acceso"), (LocaleCode.en, "is your login code")],
)
async def test_code_is_emailed_outside_development(
    session: AsyncSession, monkeypatch: pytest.MonkeyPatch, locale: LocaleCode, subject: str
) -> None:
    sent: list[Request] = []

    def fake_urlopen(request: Request, timeout: int) -> io.BytesIO:
        sent.append(request)
        return io.BytesIO()

    monkeypatch.setattr(email, "urlopen", fake_urlopen)
    settings = get_settings().model_copy(
        update={"environment": "staging", "resend_api_key": "re_test"}
    )
    code = await AuthService(settings).start(session, " Ana@Example.com ", locale)

    assert len(sent) == 1
    assert sent[0].get_header("Authorization") == "Bearer re_test"
    body = json.loads(sent[0].data)  # type: ignore[arg-type]
    assert body["to"] == ["ana@example.com"]
    assert body["subject"] == f"{code} {subject}"
    assert code in body["text"]


@pytest.mark.parametrize(
    "raw",
    ["3001234567", "ana@", "ana@example", "x <ana@example.com>", "a@example.com,b@example.com"],
)
def test_only_one_bare_email_is_accepted(raw: str) -> None:
    with pytest.raises(ValidationError):
        normalize_identifier(raw)


def test_code_requests_share_one_limit_per_address() -> None:
    auth_rate_limiter.reset()
    assert all(check_auth_rate("ana@example.com" + " " * i) for i in range(5))
    assert not check_auth_rate(" Ana@example.com")
    auth_rate_limiter.reset()
