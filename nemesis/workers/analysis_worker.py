"""
NEMESIS Lite+ — Analysis Worker
Subscribes to device_discovered events and runs fingerprinting + risk scoring.
"""

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.core.fingerprint import handle_device_discovered
from nemesis.core.risk_engine import handle_device_fingerprinted


async def start_analysis_worker():
    """
    Wire up the analysis pipeline:
        device_discovered → fingerprint → risk score
    """
    logger.info("AnalysisWorker: Starting — subscribing to events")

    # Subscribe fingerprinting to device discovery
    event_bus.subscribe("device_discovered", handle_device_discovered)

    # Subscribe risk scoring to fingerprinted devices
    event_bus.subscribe("device_fingerprinted", handle_device_fingerprinted)

    logger.info("AnalysisWorker: Pipeline ready — fingerprint → risk scoring")
