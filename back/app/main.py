from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.handlers import NoStoreCacheMiddleware, register_exception_handlers
from app.api.router import router as api_router
from app.config import get_settings
from app.db.session import SessionLocal
from app.logging_config import RequestContextMiddleware, configure_logging, get_logger
from app.modules.recovery.recompute import ensure_active_ruleset

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    configure_logging(settings.environment)

    if settings.sentry_dsn:
        try:
            import sentry_sdk  # type: ignore[import-not-found]

            from app.shared.sentry import drop_sensitive_transaction, scrub_sentry_event

            try:
                sentry_sdk.init(
                    dsn=settings.sentry_dsn,
                    environment=settings.environment,
                    send_default_pii=False,
                    include_local_variables=False,
                    traces_sample_rate=0.2,
                    before_send=scrub_sentry_event,
                    before_send_transaction=drop_sensitive_transaction,
                    max_request_body_size="never",
                )
            except TypeError:
                sentry_sdk.init(
                    dsn=settings.sentry_dsn,
                    environment=settings.environment,
                    send_default_pii=False,
                    traces_sample_rate=0.2,
                    before_send=scrub_sentry_event,
                    before_send_transaction=drop_sensitive_transaction,
                )
        except ImportError:
            logger.warning("sentry_sdk_not_installed")

    async with SessionLocal() as session:
        await ensure_active_ruleset(session)
        await session.commit()
    logger.info("app_started", environment=settings.environment)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Not_name_fit_app API",
        version="0.2.0",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(RequestContextMiddleware)
    app.add_middleware(NoStoreCacheMiddleware)
    register_exception_handlers(app)

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(api_router)
    return app


app = create_app()
