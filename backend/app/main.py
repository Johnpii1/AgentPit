from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .db import get_sessionmaker, init_db
from .errors import install_error_handlers
from .ratelimit import RateLimiter
from .routers import agents, approvals, auth, custom_scenarios, defense, misc, policies, runs
from .services.runner import sweep_stale_runs
from .services.seed import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    with get_sessionmaker()() as db:
        seed(db, get_settings())
        sweep_stale_runs(db)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="AgentPit API",
        version="0.1.0",
        description="Test, benchmark and audit AI payment agents on Stellar testnet.",
        lifespan=lifespan,
    )
    app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_methods=["*"],
                       allow_headers=["*"])
    app.state.limiter = RateLimiter()
    install_error_handlers(app)
    for r in (misc.router, auth.router, custom_scenarios.router, defense.router, agents.router, policies.router, runs.router, approvals.router):
        app.include_router(r)
    return app


app = create_app()


