"""Device region validation (TRD §7.13.2, BSEC-V3-018)."""

from __future__ import annotations

import re

_ISO_ALPHA2 = re.compile(r"^[A-Z]{2}$")

# MVP allowlist: region_config keys plus common launch markets; unknown codes are discarded.
_DEVICE_REGION_ALLOWLIST = frozenset(
    {
        "US",
        "CO",
        "MX",
        "CA",
        "BR",
        "AR",
        "CL",
        "PE",
        "EC",
        "VE",
        "ES",
        "GB",
        "DE",
        "FR",
        "IT",
        "PT",
        "AU",
        "NZ",
        "JP",
        "KR",
        "IN",
    }
)


def normalize_device_region(raw: str | None) -> tuple[str | None, str | None]:
    """Return `(country, region_source)` or `(None, None)` when discarded."""
    if raw is None or not str(raw).strip():
        return None, None
    code = str(raw).strip().upper()
    if not _ISO_ALPHA2.fullmatch(code) or code not in _DEVICE_REGION_ALLOWLIST:
        return None, None
    return code, "device"