"""
NEMESIS Lite+ — Device Fingerprinting Module
Identifies device type and OS based on network metadata heuristics.
Emits: device_fingerprinted
"""

import random

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.database.db_manager import update_device_fingerprint


# ── Fingerprint knowledge base ───────────────────────────────────────────────

FINGERPRINT_RULES = {
    "Raspberry Pi Foundation": {
        "device_type": "Linux IoT Device",
        "os_guess": "Raspbian Linux",
    },
    "ESP32 IoT Module": {
        "device_type": "Embedded IoT Sensor",
        "os_guess": "FreeRTOS / ESP-IDF",
    },
    "Samsung Electronics": {
        "device_type": "Smart TV / Mobile",
        "os_guess": "Tizen / Android",
    },
    "Cisco Systems": {
        "device_type": "Network Router/Switch",
        "os_guess": "Cisco IOS",
    },
    "Apple Inc.": {
        "device_type": "Apple Device",
        "os_guess": "macOS / iOS",
    },
    "Google LLC": {
        "device_type": "Google Smart Device",
        "os_guess": "Android / Fuchsia",
    },
    "VMware": {
        "device_type": "Virtual Machine",
        "os_guess": "Linux / Windows (VM)",
    },
    "Oracle VirtualBox": {
        "device_type": "Virtual Machine",
        "os_guess": "Linux / Windows (VM)",
    },
}

# TTL-based OS guessing
TTL_SIGNATURES = {
    (60, 65): "Linux",
    (120, 130): "Windows",
    (250, 256): "Cisco IOS / Solaris",
    (30, 35): "Embedded / IoT RTOS",
}


def guess_os_from_ttl(ttl: int) -> str:
    """Estimate OS family from TTL value."""
    for (low, high), os_name in TTL_SIGNATURES.items():
        if low <= ttl <= high:
            return os_name
    return "Unknown OS"


def fingerprint_device(ip: str, mac: str, vendor: str,
                       ttl: int | None = None) -> dict:
    """
    Determine device type and OS from vendor + TTL heuristics.
    Returns fingerprint dict.
    """
    # Vendor-based matching
    fp = FINGERPRINT_RULES.get(vendor, {
        "device_type": "Unknown IoT",
        "os_guess": "Unknown",
    })

    device_type = fp["device_type"]
    os_guess = fp["os_guess"]

    # Refine with TTL if available
    if ttl is not None:
        ttl_os = guess_os_from_ttl(ttl)
        if ttl_os != "Unknown OS":
            os_guess = ttl_os

    return {
        "ip": ip,
        "mac": mac,
        "vendor": vendor,
        "device_type": device_type,
        "os_guess": os_guess,
    }


async def handle_device_discovered(data: dict):
    """
    Event handler: device_discovered → fingerprint → emit device_fingerprinted.
    """
    ip = data["ip"]
    mac = data["mac"]
    vendor = data.get("vendor", "Unknown Vendor")

    # Simulate a TTL value for demo purposes
    simulated_ttl = random.choice([64, 128, 255, 32, 64, 64, 128])

    fp = fingerprint_device(ip, mac, vendor, ttl=simulated_ttl)

    # Persist to database
    update_device_fingerprint(ip, fp["device_type"], fp["os_guess"])

    logger.info(
        f"Fingerprint: 🔍 {ip} → {fp['device_type']} "
        f"({fp['os_guess']}) [TTL={simulated_ttl}]"
    )

    await event_bus.emit("device_fingerprinted", fp)
