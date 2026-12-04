import asyncio
import json
from urllib.request import Request, urlopen

from app.config import Settings
from app.db.models import LocaleCode

# (subject, body)
COPY = {
    LocaleCode.es: (
        "{code} es tu código de acceso",
        "Tu código de acceso es {code}. Vence en {minutes} minutos.\n\n"
        "Si no lo pediste, ignora este correo.",
    ),
    LocaleCode.en: (
        "{code} is your login code",
        "Your login code is {code}. It expires in {minutes} minutes.\n\n"
        "If you didn't request it, ignore this email.",
    ),
}


async def send_login_code(settings: Settings, email: str, code: str, locale: LocaleCode) -> None:
    """Email the code through Resend. A rejected or failed send raises, so the client gets a 5xx."""
    subject, text = COPY[locale]
    request = Request(
        "https://api.resend.com/emails",
        data=json.dumps(
            {
                "from": settings.email_from,
                "to": [email],
                "subject": subject.format(code=code),
                "text": text.format(code=code, minutes=settings.verification_code_ttl_minutes),
            }
        ).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {settings.resend_api_key}",
            "Content-Type": "application/json",
            # Resend answers 403 to urllib's default User-Agent.
            "User-Agent": "api/1.0",
        },
    )
    response = await asyncio.to_thread(urlopen, request, timeout=10)
    response.close()
