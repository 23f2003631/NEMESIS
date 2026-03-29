"""
NEMESIS Lite+ — Network API Routes
REST endpoints for network events and statistics.
"""

from fastapi import APIRouter

from nemesis.database.db_manager import get_network_events, get_stats

router = APIRouter(prefix="/api/network", tags=["Network"])


@router.get("/events")
async def network_events(limit: int = 50):
    """Get recent network events."""
    events = get_network_events(limit=limit)
    return {"events": events, "count": len(events)}


@router.get("/stats")
async def network_stats():
    """Get aggregate network statistics for the dashboard."""
    stats = get_stats()
    return stats
