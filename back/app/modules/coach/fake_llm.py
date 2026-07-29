from app.modules.coach.domain.ports import LlmProvider


class FakeLlmProvider(LlmProvider):
    async def complete(self, system_prompt: str, user_message: str, locale: str) -> tuple[str, int]:
        lang = "en" if locale.startswith("en") else "es"
        if lang == "es":
            reply = (
                "Gracias por compartir. Con los datos que tengo, te sugiero escuchar tu cuerpo hoy: "
                "si el índice está en banda amarilla o roja, prioriza técnica, sueño y una sesión más "
                "ligera. Si sientes dolor agudo o fuera de lo habitual, consulta a un profesional.\n\n"
                f"Tu pregunta: «{user_message[:120]}»"
            )
        else:
            reply = (
                "Thanks for sharing. Based on your data, listen to your body today: "
                "if your index is in the yellow or red band, favor technique, sleep, and a lighter session. "
                "If you feel acute or unusual pain, see a health professional.\n\n"
                f"Your question: \"{user_message[:120]}\""
            )
        tokens = max(1, len(reply.split()))
        return reply, tokens
