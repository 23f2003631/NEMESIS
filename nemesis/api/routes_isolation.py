"""
NEMESIS Lite+ — Isolation API Routes
REST endpoints for device isolation management.
"""

from fastapi import APIRouter
from pydantic import BaseModel

from nemesis.core.isolation_engine import (
    isolate_device, release_device, get_isolated_devices
)

router = APIRouter(prefix="/api/isolation", tags=["Isolation"])


class IsolateRequest(BaseModel):
    ip: str
    policy: str = "full_quarantine"


@router.post("/isolate")
async def isolate(request: IsolateRequest):
    """Isolate a device by IP address."""
    result = await isolate_device(request.ip, request.policy)
    return result


@router.delete("/release/{ip}")
async def release(ip: str):
    """Release a device from isolation."""
    result = await release_device(ip)
    return result


@router.get("/status")
async def isolation_status():
    """Get all currently isolated devices."""
    isolated = get_isolated_devices()
    return {"isolated_devices": isolated, "count": len(isolated)}
