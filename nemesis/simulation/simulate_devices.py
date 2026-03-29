"""
NEMESIS Lite+ — Device Simulation
Generates fake device discovery events for demo mode.
"""

import asyncio
import random
from datetime import datetime, timezone

from loguru import logger

from nemesis.core.discovery import process_arp_packet


SIMULATED_NETWORK = [
    {"ip": "192.168.1.10", "mac": "AA:BB:CC:11:22:33", "label": "Raspberry Pi Sensor"},
    {"ip": "192.168.1.20", "mac": "DE:AD:BE:44:55:66", "label": "ESP32 Temperature Monitor"},
    {"ip": "192.168.1.30", "mac": "00:1A:2B:77:88:99", "label": "Samsung Smart TV"},
    {"ip": "192.168.1.40", "mac": "48:2C:6A:AA:BB:CC", "label": "Cisco Router"},
    {"ip": "192.168.1.50", "mac": "B8:27:EB:DD:EE:FF", "label": "Raspberry Pi Camera"},
    {"ip": "192.168.1.60", "mac": "3C:22:FB:11:33:55", "label": "MacBook Pro"},
    {"ip": "192.168.1.70", "mac": "F4:F5:D8:22:44:66", "label": "Google Nest Hub"},
    {"ip": "192.168.1.80", "mac": "DC:A6:32:33:55:77", "label": "Raspberry Pi NAS"},
    {"ip": "192.168.1.100", "mac": "00:50:56:AA:CC:EE", "label": "VMware Server"},
    {"ip": "192.168.1.150", "mac": "08:00:27:BB:DD:FF", "label": "VirtualBox Dev VM"},
    {"ip": "192.168.1.200", "mac": "DE:AD:BE:99:88:77", "label": "Rogue IoT Device"},
    {"ip": "10.0.0.55", "mac": "AA:BB:CC:FF:EE:DD", "label": "External Scanner"},
]


async def run_device_simulation(interval: float = 5.0, burst: bool = True):
    """
    Generate simulated device discoveries.
    
    Args:
        interval: Seconds between discoveries
        burst: If True, discover all devices quickly at start
    """
    logger.info(f"DeviceSimulation: Starting — {len(SIMULATED_NETWORK)} devices in network")

    if burst:
        # Initial burst — discover most devices quickly
        logger.info("DeviceSimulation: Initial burst — discovering all devices")
        for device in SIMULATED_NETWORK[:8]:
            await process_arp_packet(device["ip"], device["mac"])
            await asyncio.sleep(0.5)

    # Continuous discovery loop
    while True:
        device = random.choice(SIMULATED_NETWORK)
        await process_arp_packet(device["ip"], device["mac"])
        await asyncio.sleep(interval + random.uniform(-2, 3))
