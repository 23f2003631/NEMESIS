"""
NEMESIS Lite+ — Honeypot API Routes
REST endpoints for honeypot management.
"""

from fastapi import APIRouter

from nemesis.core.honeypot_manager import (
    start_honeypot, stop_honeypot, get_honeypot_status
)
from nemesis.database.db_manager import get_honeypot_logs

router = APIRouter(prefix="/api/honeypots", tags=["Honeypots"])


@router.get("/status")
async def honeypot_status():
    """Get status of all honeypot containers."""
    return get_honeypot_status()


@router.get("/logs")
async def honeypot_logs(limit: int = 100):
    """Get honeypot interaction logs."""
    logs = get_honeypot_logs(limit=limit)
    return {"logs": logs, "count": len(logs)}


@router.post("/{name}/start")
async def start(name: str):
    """Start a honeypot container."""
    result = await start_honeypot(name)
    return result


@router.post("/{name}/stop")
async def stop(name: str):
    """Stop a honeypot container."""
    result = await stop_honeypot(name)
    return result
