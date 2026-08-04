import hashlib
import secrets
import uuid
from datetime import UTC, datetime, timedelta

import jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings, get_settings
from app.db.models import (
    Consent,
    ConsentType,
    IdentifierType,
    NotificationPreferences,
    RefreshToken,
    User,
    UserProfile,
    UserStatus,
    VerificationCode,
    VerificationPurpose,
)
from app.shared.errors import NotFoundError, UnauthorizedError, ValidationError


def hash_value(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def normalize_identifier(raw: str) -> tuple[str, IdentifierType]:
    value = raw.strip().lower()
    if "@" in value:
        return value, IdentifierType.email
    digits = "".join(ch for ch in value if ch.isdigit())
    if len(digits) >= 7:
        return f"+{digits}", IdentifierType.phone
    raise ValidationError("Identifier must be a valid email or phone number")


class TokenPair:
    def __init__(self, access_token: str, refresh_token: str, expires_in: int) -> None:
        self.access_token = access_token
        self.refresh_token = refresh_token
        self.expires_in = expires_in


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

    async def register(self, session: AsyncSession, identifier: str) -> tuple[User, str]:
        normalized, id_type = normalize_identifier(identifier)
        existing = await session.scalar(
            select(User).where(User.identifier == normalized, User.deleted_at.is_(None))
        )
        if existing and existing.status == UserStatus.active:
            raise ValidationError("Account already exists — use login")
        user = existing or User(identifier=normalized, identifier_type=id_type)
        if not existing:
            session.add(user)
            await session.flush()

        code = self.settings.dev_verification_code if self.settings.environment == "development" else f"{secrets.randbelow(900000) + 100000:06d}"
        verification = VerificationCode(
            user_id=user.id,
            code_hash=hash_value(code),
            purpose=VerificationPurpose.register,
            expires_at=datetime.now(UTC) + timedelta(minutes=self.settings.verification_code_ttl_minutes),
        )
        session.add(verification)
        await session.commit()
        await session.refresh(user)
        return user, code

    async def verify_code(
        self,
        session: AsyncSession,
        identifier: str,
        code: str,
        *,
        purpose: VerificationPurpose,
        consent_version: str = "1.0",
    ) -> TokenPair:
        normalized, _ = normalize_identifier(identifier)
        user = await session.scalar(
            select(User).where(User.identifier == normalized, User.deleted_at.is_(None))
        )
        if user is None:
            raise NotFoundError("User not found")

        record = await session.scalar(
            select(VerificationCode)
            .where(
                VerificationCode.user_id == user.id,
                VerificationCode.purpose == purpose,
                VerificationCode.consumed_at.is_(None),
            )
            .order_by(VerificationCode.created_at.desc())
        )
        if record is None:
            raise ValidationError("No verification code found")

        valid_code = hash_value(code) == record.code_hash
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

        if purpose == VerificationPurpose.register:
            session.add(
                Consent(user_id=user.id, type=ConsentType.health_data, version=consent_version)
            )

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

    async def login(self, session: AsyncSession, identifier: str) -> tuple[User, str]:
        normalized, _ = normalize_identifier(identifier)
        user = await session.scalar(
            select(User).where(User.identifier == normalized, User.deleted_at.is_(None))
        )
        if user is None or user.status != UserStatus.active:
            raise NotFoundError("User not found")
        code = self.settings.dev_verification_code if self.settings.environment == "development" else f"{secrets.randbelow(900000) + 100000:06d}"
        session.add(
            VerificationCode(
                user_id=user.id,
                code_hash=hash_value(code),
                purpose=VerificationPurpose.login,
                expires_at=datetime.now(UTC) + timedelta(minutes=self.settings.verification_code_ttl_minutes),
            )
        )
        await session.commit()
        return user, code
