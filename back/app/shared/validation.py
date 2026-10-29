"""Turn Pydantic error locations into field names. Submitted values are never echoed."""

from collections.abc import Iterable, Mapping, Sequence
from typing import Any

_ROOT_LOCS = frozenset({"body", "query", "path", "header", "cookie"})


def field_names(
    errors: Iterable[Mapping[str, Any]], *, strip: Sequence[str] = ()
) -> list[str]:
    names: list[str] = []
    for err in errors:
        parts = [str(p) for p in err.get("loc", ()) if isinstance(p, str)]
        while parts and (parts[0] in _ROOT_LOCS or parts[0] in strip):
            parts = parts[1:]
        name = ".".join(parts) or "body"
        if name not in names:
            names.append(name)
    return names
