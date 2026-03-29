"""
NEMESIS Lite+ — Alert API Routes
REST endpoints for security alerts.
"""

from fastapi import APIRouter

from nemesis.database.db_manager import get_all_alerts

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])


@router.get("")
async def list_alerts(limit: int = 100):
    """Get all security alerts."""
    alerts = get_all_alerts(limit=limit)
    return {"alerts": alerts, "count": len(alerts)}


@router.get("/recent")
async def recent_alerts():
    """Get the 10 most recent alerts."""
    alerts = get_all_alerts(limit=10)
    return {"alerts": alerts, "count": len(alerts)}
