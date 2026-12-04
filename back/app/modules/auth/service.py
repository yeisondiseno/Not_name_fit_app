import hashlib
import hmac
import re
import secrets
import uuid
from datetime import UTC, datetime, timedelta

import jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings, get_settings
from app.db.models import (
    IdentifierType,
    LocaleCode,
    NotificationPreferences,
    RefreshToken,
    User,
    UserProfile,
    UserStatus,
    VerificationCode,
    VerificationPurpose,
)
from app.modules.auth.email import send_login_code
from app.shared.errors import NotFoundError, UnauthorizedError, ValidationError

# One bare address: no display name, no list, so a code only reaches the address it belongs to.
EMAIL_PATTERN = re.compile(r'[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+')


def hash_value(value: str) -> str:
    """SHA-256 of a high-entropy secret (refresh tokens). Not for OTPs."""
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def hash_otp(code: str, pepper: str) -> str:
    """HMAC-SHA256 of a 6-digit OTP. The pepper must not live in the database (BSEC-A-002)."""
    return hmac.new(pepper.encode("utf-8"), code.encode("utf-8"), hashlib.sha256).hexdigest()


def otp_matches(code: str, stored_hex: str, pepper: str) -> bool:
    expected = hash_otp(code, pepper)
    if len(expected) != len(stored_hex):
        return False
    return hmac.compare_digest(expected, stored_hex)


def normalize_identifier(raw: str) -> str:
    value = raw.strip().lower()
    if len(value) > 254 or not EMAIL_PATTERN.fullmatch(value):
        raise ValidationError("Identifier must be a valid email")
    return value


class TokenPair:
    def __init__(
        self, access_token: str, refresh_token: str, expires_in: int, user_id: uuid.UUID
    ) -> None:
        self.access_token = access_token
        self.refresh_token = refresh_token
        self.expires_in = expires_in
        self.user_id = user_id


class AuthService:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    def issue_tokens(self, user_id: uuid.UUID) -> TokenPair:
        now = datetime.now(UTC)
        access_exp = now + timedelta(minutes=self.settings.access_token_minutes)
        refresh_plain = secrets.token_urlsafe(48)
        payload = {"sub": str(user_id), "exp": access_exp, "type": "access"}
        access_token = jwt.encode(payload, self.settings.jwt_secret, algorithm=self.settings.jwt_algorithm)
        return TokenPair(
            access_token=access_token,
            refresh_token=refresh_plain,
            expires_in=self.settings.access_token_minutes * 60,
            user_id=user_id,
        )

    def decode_access(self, token: str) -> uuid.UUID:
        try:
            payload = jwt.decode(
                token, self.settings.jwt_secret, algorithms=[self.settings.jwt_algorithm]
            )
        except jwt.PyJWTError as exc:
            raise UnauthorizedError("Invalid access token") from exc
        if payload.get("type") != "access":
            raise UnauthorizedError("Invalid token type")
        return uuid.UUID(str(payload["sub"]))

    async def start(self, session: AsyncSession, identifier: str, locale: LocaleCode) -> str:
        """Single auth path: send a code for new, pending and active identifiers alike.

        The caller must return the same response in every case (no account enumeration).
        """
        normalized = normalize_identifier(identifier)
        user = await session.scalar(
            select(User).where(User.identifier == normalized, User.deleted_at.is_(None))
        )
        if user is None:
            user = User(identifier=normalized, identifier_type=IdentifierType.email)
            session.add(user)
            await session.flush()
        purpose = (
            VerificationPurpose.login
            if user.status == UserStatus.active
            else VerificationPurpose.register
        )
        code = self.settings.dev_verification_code if self.settings.environment == "development" else f"{secrets.randbelow(900000) + 100000:06d}"
        session.add(
            VerificationCode(
                user_id=user.id,
                code_hash=hash_otp(code, self.settings.resolved_otp_pepper),
                purpose=purpose,
                expires_at=datetime.now(UTC) + timedelta(minutes=self.settings.verification_code_ttl_minutes),
            )
        )
        await session.commit()
        if not self.settings.is_development:
            await send_login_code(self.settings, normalized, code, locale)
        return code

    async def verify_code(self, session: AsyncSession, identifier: str, code: str) -> TokenPair:
        """Consumes the latest unconsumed code of any purpose. Never records consent."""
        normalized = normalize_identifier(identifier)
        user = await session.scalar(
            select(User).where(User.identifier == normalized, User.deleted_at.is_(None))
        )
        if user is None:
            raise NotFoundError("User not found")

        record = await session.scalar(
            select(VerificationCode)
            .where(
                VerificationCode.user_id == user.id,
                VerificationCode.consumed_at.is_(None),
            )
            .order_by(VerificationCode.created_at.desc())
            .limit(1)
        )
        if record is None:
            raise ValidationError("No verification code found")

        valid_code = otp_matches(code, record.code_hash, self.settings.resolved_otp_pepper)
        if self.settings.environment == "development":
            valid_code = valid_code or code == self.settings.dev_verification_code
        if record.attempts >= 5:
            raise ValidationError("Too many verification attempts")
        if not valid_code or record.expires_at < datetime.now(UTC):
            record.attempts += 1
            await session.commit()
            raise ValidationError("Invalid or expired verification code")

        record.consumed_at = datetime.now(UTC)
        user.status = UserStatus.active
        user.updated_at = datetime.now(UTC)

        profile = await session.get(UserProfile, user.id)
        if profile is None:
            session.add(UserProfile(user_id=user.id))
        prefs = await session.get(NotificationPreferences, user.id)
        if prefs is None:
            session.add(NotificationPreferences(user_id=user.id))

        tokens = self.issue_tokens(user.id)
        session.add(
            RefreshToken(
                user_id=user.id,
                token_hash=hash_value(tokens.refresh_token),
                expires_at=datetime.now(UTC) + timedelta(days=self.settings.refresh_token_days),
            )
        )
        await session.commit()
        return tokens

    async def refresh(self, session: AsyncSession, refresh_token: str) -> TokenPair:
        token_hash = hash_value(refresh_token)
        row = await session.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
        if row is None or row.revoked_at is not None or row.expires_at < datetime.now(UTC):
            raise UnauthorizedError("Invalid refresh token")
        row.revoked_at = datetime.now(UTC)
        tokens = self.issue_tokens(row.user_id)
        session.add(
            RefreshToken(
                user_id=row.user_id,
                token_hash=hash_value(tokens.refresh_token),
                expires_at=datetime.now(UTC) + timedelta(days=self.settings.refresh_token_days),
            )
        )
        await session.commit()
        return tokens
