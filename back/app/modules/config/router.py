from fastapi import APIRouter

from app.modules.config.flags import flags_payload

router = APIRouter(tags=["config"])


@router.get("/config/flags")
async def get_feature_flags() -> dict[str, object]:
    return flags_payload()
