"""
NEMESIS Lite+ — Packet Sniffer Worker
Background worker that drives network discovery.
"""

import asyncio

from loguru import logger

from nemesis.config import ENABLE_SIMULATION, NETWORK_INTERFACE, SIM_DEVICE_INTERVAL
from nemesis.core.discovery import simulate_discovery, start_sniffer


async def run_packet_sniffer():
    """
    Main entry point for the packet sniffer worker.
    Uses simulation mode if configured, otherwise real sniffing.
    """
    logger.info("PacketSnifferWorker: Starting...")

    if ENABLE_SIMULATION:
        logger.info("PacketSnifferWorker: Running in SIMULATION mode")
        await simulate_discovery(interval=SIM_DEVICE_INTERVAL)
    else:
        logger.info(f"PacketSnifferWorker: Sniffing on {NETWORK_INTERFACE}")
        # Run blocking sniffer in executor
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, start_sniffer, NETWORK_INTERFACE)
