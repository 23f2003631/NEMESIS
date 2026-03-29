"""
NEMESIS Lite+ — Device API Routes
REST endpoints for device management.
"""

from fastapi import APIRouter, HTTPException

from nemesis.database.db_manager import get_all_devices, get_device_by_ip

router = APIRouter(prefix="/api/devices", tags=["Devices"])


@router.get("")
async def list_devices():
    """Get all discovered devices."""
    devices = get_all_devices()
    return {"devices": devices, "count": len(devices)}


@router.get("/{ip}")
async def get_device(ip: str):
    """Get a specific device by IP address."""
    device = get_device_by_ip(ip)
    if not device:
        raise HTTPException(status_code=404, detail=f"Device {ip} not found")
    return device
