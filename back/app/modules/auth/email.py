import asyncio
import json
from urllib.request import Request, urlopen

from app.config import Settings


async def send_login_code(settings: Settings, email: str, code: str) -> None:
    """Email the code through Resend. A rejected or failed send raises, so the client gets a 5xx."""
    request = Request(
        "https://api.resend.com/emails",
        data=json.dumps(
            {
                "from": settings.email_from,
                "to": [email],
                "subject": f"{code} es tu código de acceso",
                "text": (
                    f"Tu código de acceso es {code}. "
                    f"Vence en {settings.verification_code_ttl_minutes} minutos.\n\n"
                    "Si no lo pediste, ignora este correo."
                ),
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
