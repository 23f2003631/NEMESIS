"""
NEMESIS Lite+ — Network Discovery Module
Discovers devices on the local network via ARP packet sniffing.
Emits: device_discovered
"""

import asyncio
import random
from datetime import datetime, timezone

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.database.db_manager import upsert_device


# ── Simulated OUI database for MAC vendor lookup ─────────────────────────────
OUI_DATABASE = {
    "AA:BB:CC": "Raspberry Pi Foundation",
    "DE:AD:BE": "ESP32 IoT Module",
    "00:1A:2B": "Samsung Electronics",
    "48:2C:6A": "Cisco Systems",
    "B8:27:EB": "Raspberry Pi",
    "DC:A6:32": "Raspberry Pi",
    "00:50:56": "VMware",
    "08:00:27": "Oracle VirtualBox",
    "3C:22:FB": "Apple Inc.",
    "F4:F5:D8": "Google LLC",
}


def get_vendor(mac: str) -> str:
    """Lookup manufacturer from MAC OUI prefix."""
    prefix = mac[:8].upper()
    return OUI_DATABASE.get(prefix, "Unknown Vendor")


async def process_arp_packet(ip: str, mac: str):
    """
    Process a discovered device — store in DB and emit event.
    Called by the packet sniffer or simulation.
    """
    vendor = get_vendor(mac)
    device = upsert_device(ip=ip, mac=mac)

    logger.info(f"Discovery: 📡 Device found — {ip} ({mac}) [{vendor}]")

    await event_bus.emit("device_discovered", {
        "ip": ip,
        "mac": mac,
        "vendor": vendor,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    return device


def start_sniffer(interface: str = "eth0"):
    """
    Start real ARP packet sniffing using Scapy.
    NOTE: Requires root/admin privileges.
    Falls back gracefully if Scapy is unavailable.
    """
    try:
        from scapy.all import sniff, ARP

        def handle_packet(packet):
            if packet.haslayer(ARP) and packet[ARP].op == 2:  # ARP reply
                ip = packet[ARP].psrc
                mac = packet[ARP].hwsrc
                loop = asyncio.get_event_loop()
                loop.create_task(process_arp_packet(ip, mac))

        logger.info(f"Discovery: Starting ARP sniffer on {interface}")
        sniff(
            iface=interface,
            filter="arp",
            prn=handle_packet,
            store=0,
        )
    except ImportError:
        logger.warning("Discovery: Scapy not available — use simulation mode")
    except PermissionError:
        logger.warning("Discovery: Root privileges required for sniffing — use simulation mode")
    except Exception as e:
        logger.error(f"Discovery: Sniffer error — {e}")


# ── Simulated device discovery ───────────────────────────────────────────────

SIMULATED_DEVICES = [
    {"ip": "192.168.1.10", "mac": "AA:BB:CC:11:22:33"},
    {"ip": "192.168.1.20", "mac": "DE:AD:BE:44:55:66"},
    {"ip": "192.168.1.30", "mac": "00:1A:2B:77:88:99"},
    {"ip": "192.168.1.40", "mac": "48:2C:6A:AA:BB:CC"},
    {"ip": "192.168.1.50", "mac": "B8:27:EB:DD:EE:FF"},
    {"ip": "192.168.1.60", "mac": "3C:22:FB:11:33:55"},
    {"ip": "192.168.1.70", "mac": "F4:F5:D8:22:44:66"},
    {"ip": "192.168.1.80", "mac": "DC:A6:32:33:55:77"},
    {"ip": "192.168.1.100", "mac": "00:50:56:AA:CC:EE"},
    {"ip": "192.168.1.150", "mac": "08:00:27:BB:DD:FF"},
]


async def simulate_discovery(interval: float = 5.0):
    """Continuously emit simulated device discoveries."""
    logger.info("Discovery: 🎭 Simulation mode — generating fake devices")
    while True:
        device = random.choice(SIMULATED_DEVICES)
        await process_arp_packet(device["ip"], device["mac"])
        await asyncio.sleep(interval + random.uniform(-1, 2))
