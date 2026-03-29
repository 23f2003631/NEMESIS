"""
NEMESIS Lite+ — Response Worker
Subscribes to attack_detected events and triggers honeypot deployment + isolation.
"""

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.core.honeypot_manager import handle_attack_detected
from nemesis.core.isolation_engine import handle_attack_for_isolation


async def start_response_worker():
    """
    Wire up the security response pipeline:
        attack_detected → deploy honeypots + isolate device
    """
    logger.info("ResponseWorker: Starting — subscribing to events")

    # Subscribe honeypot deployment to attack detection
    event_bus.subscribe("attack_detected", handle_attack_detected)

    # Subscribe device isolation to attack detection
    event_bus.subscribe("attack_detected", handle_attack_for_isolation)

    logger.info("ResponseWorker: Pipeline ready — honeypot deploy + isolation")
