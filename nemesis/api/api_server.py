"""
NEMESIS Lite+ — FastAPI Application Server
Main entry point for the NEMESIS backend.
Initializes DB, starts background workers, and mounts all API routes.
"""

import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger

from nemesis.config import (
    API_HOST, API_PORT, FRONTEND_URL, ENABLE_SIMULATION,
    LOG_LEVEL, LOG_DIR, SIM_ATTACK_INTERVAL,
)
from nemesis.database.db_manager import init_db
from nemesis.core.honeytoken_engine import init_default_tokens

# Import route modules
from nemesis.api.routes_devices import router as devices_router
from nemesis.api.routes_alerts import router as alerts_router
from nemesis.api.routes_isolation import router as isolation_router
from nemesis.api.routes_honeypots import router as honeypots_router
from nemesis.api.routes_network import router as network_router

# Import workers
from nemesis.workers.analysis_worker import start_analysis_worker
from nemesis.workers.response_worker import start_response_worker
from nemesis.workers.packet_sniffer_worker import run_packet_sniffer
from nemesis.simulation.simulate_attack import run_attack_simulation


# ── Configure Loguru ─────────────────────────────────────────────────────────

logger.add(
    LOG_DIR / "nemesis_{time}.log",
    rotation="10 MB",
    retention="7 days",
    level=LOG_LEVEL,
    format="{time:YYYY-MM-DD HH:mm:ss} | {level:<8} | {name}:{line} — {message}",
)


# ── Background task handles ──────────────────────────────────────────────────

_background_tasks: list[asyncio.Task] = []


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycle."""
    logger.info("=" * 60)
    logger.info("  NEMESIS Lite+ — Starting Up")
    logger.info("  Neural Edge-based Mimicry & Entrapment System")
    logger.info("=" * 60)

    # 1. Initialize database
    init_db()

    # 2. Initialize honeytokens
    init_default_tokens()

    # 3. Start analysis and response workers (event subscriptions)
    await start_analysis_worker()
    await start_response_worker()

    # 4. Start background tasks
    _background_tasks.append(
        asyncio.create_task(run_packet_sniffer())
    )

    if ENABLE_SIMULATION:
        _background_tasks.append(
            asyncio.create_task(run_attack_simulation(interval=SIM_ATTACK_INTERVAL))
        )
        logger.info("Simulation mode ENABLED — generating fake traffic")

    logger.info(f"API server ready at http://{API_HOST}:{API_PORT}")
    logger.info(f"Swagger docs at http://{API_HOST}:{API_PORT}/docs")

    yield  # ← Server is running

    # Shutdown
    logger.info("NEMESIS Lite+ — Shutting down...")
    for task in _background_tasks:
        task.cancel()
    await asyncio.gather(*_background_tasks, return_exceptions=True)
    logger.info("All background tasks stopped. Goodbye.")


# ── Create FastAPI app ───────────────────────────────────────────────────────

app = FastAPI(
    title="NEMESIS Lite+",
    description="Neural Edge-based Mimicry & Entrapment System for IoT Security",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount route modules
app.include_router(devices_router)
app.include_router(alerts_router)
app.include_router(isolation_router)
app.include_router(honeypots_router)
app.include_router(network_router)


@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint."""
    return {
        "system": "NEMESIS Lite+",
        "status": "operational",
        "simulation_mode": ENABLE_SIMULATION,
    }


@app.get("/api/health", tags=["Health"])
async def health():
    """Detailed health check."""
    from nemesis.database.db_manager import get_stats
    stats = get_stats()
    return {
        "status": "healthy",
        "simulation_mode": ENABLE_SIMULATION,
        "stats": stats,
    }


# ── Direct run support ───────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "nemesis.api.api_server:app",
        host=API_HOST,
        port=API_PORT,
        reload=True,
    )
