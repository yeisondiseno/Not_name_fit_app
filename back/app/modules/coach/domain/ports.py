from typing import Protocol


class LlmProvider(Protocol):
    async def complete(self, system_prompt: str, user_message: str, locale: str) -> tuple[str, int]:
        """Return assistant text and approximate token count."""
