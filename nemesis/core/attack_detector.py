"""
NEMESIS Lite+ — Attack Detection Module
Detects suspicious network behavior using heuristic rules.
Emits: attack_detected
"""

import asyncio
import random
import json
from collections import defaultdict
from datetime import datetime, timezone

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.database.db_manager import create_alert, create_network_event


# ── Detection state ──────────────────────────────────────────────────────────

_syn_counters: dict[str, list[float]] = defaultdict(list)  # IP → timestamps
_port_scan_counters: dict[str, set[int]] = defaultdict(set)  # IP → unique ports
_ssh_attempt_counters: dict[str, int] = defaultdict(int)  # IP → attempt count

# Thresholds
SYN_BURST_THRESHOLD = 50       # SYN packets in window
SYN_BURST_WINDOW = 10.0        # seconds
PORT_SCAN_THRESHOLD = 15       # unique ports in window
SSH_BRUTE_THRESHOLD = 10       # failed attempts


def reset_counters():
    """Reset all detection counters."""
    _syn_counters.clear()
    _port_scan_counters.clear()
    _ssh_attempt_counters.clear()


async def detect_syn_burst(source_ip: str, timestamp: float) -> bool:
    """Detect SYN packet floods from a single source."""
    _syn_counters[source_ip].append(timestamp)
    # Prune old entries
    cutoff = timestamp - SYN_BURST_WINDOW
    _syn_counters[source_ip] = [t for t in _syn_counters[source_ip] if t > cutoff]

    if len(_syn_counters[source_ip]) >= SYN_BURST_THRESHOLD:
        await _raise_alert(
            source_ip=source_ip,
            alert_type="syn_flood",
            severity="critical",
            description=(
                f"SYN flood detected: {len(_syn_counters[source_ip])} "
                f"SYN packets in {SYN_BURST_WINDOW}s from {source_ip}"
            ),
        )
        _syn_counters[source_ip].clear()
        return True
    return False


async def detect_port_scan(source_ip: str, dest_port: int) -> bool:
    """Detect rapid port scanning across many ports."""
    _port_scan_counters[source_ip].add(dest_port)

    if len(_port_scan_counters[source_ip]) >= PORT_SCAN_THRESHOLD:
        ports = sorted(_port_scan_counters[source_ip])
        await _raise_alert(
            source_ip=source_ip,
            alert_type="port_scan",
            severity="high",
            description=(
                f"Port scan detected: {len(ports)} unique ports probed "
                f"by {source_ip} — ports: {ports[:10]}..."
            ),
        )
        _port_scan_counters[source_ip].clear()
        return True
    return False


async def detect_ssh_brute_force(source_ip: str) -> bool:
    """Detect SSH brute-force login attempts."""
    _ssh_attempt_counters[source_ip] += 1

    if _ssh_attempt_counters[source_ip] >= SSH_BRUTE_THRESHOLD:
        await _raise_alert(
            source_ip=source_ip,
            alert_type="ssh_brute_force",
            severity="critical",
            description=(
                f"SSH brute-force detected: {_ssh_attempt_counters[source_ip]} "
                f"failed login attempts from {source_ip}"
            ),
        )
        _ssh_attempt_counters[source_ip] = 0
        return True
    return False


async def _raise_alert(source_ip: str, alert_type: str,
                       severity: str, description: str):
    """Create alert in DB and emit attack_detected event."""
    alert = create_alert(
        alert_type=alert_type,
        device_ip=source_ip,
        description=description,
        severity=severity,
    )

    create_network_event(
        event_type=f"alert:{alert_type}",
        event_data=json.dumps({"severity": severity, "ip": source_ip}),
        source_ip=source_ip,
    )

    logger.warning(f"AttackDetector: 🚨 {alert_type.upper()} — {description}")

    await event_bus.emit("attack_detected", {
        "alert_id": alert["id"],
        "alert_type": alert_type,
        "source_ip": source_ip,
        "severity": severity,
        "description": description,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })


# ── Simulation ───────────────────────────────────────────────────────────────

SIMULATED_ATTACKS = [
    {
        "type": "port_scan",
        "source_ip": "192.168.1.200",
        "description": "Nmap SYN scan from rogue device",
        "severity": "high",
    },
    {
        "type": "ssh_brute_force",
        "source_ip": "10.0.0.55",
        "description": "Hydra SSH brute-force attempt",
        "severity": "critical",
    },
    {
        "type": "syn_flood",
        "source_ip": "172.16.0.99",
        "description": "SYN flood targeting IoT gateway",
        "severity": "critical",
    },
    {
        "type": "traffic_spike",
        "source_ip": "192.168.1.150",
        "description": "Unusual outbound traffic volume from smart TV",
        "severity": "medium",
    },
    {
        "type": "port_scan",
        "source_ip": "192.168.1.30",
        "description": "Internal device scanning network ports",
        "severity": "high",
    },
]


async def simulate_attacks(interval: float = 15.0):
    """Generate simulated attack events for demo mode."""
    logger.info("AttackDetector: 🎭 Simulation mode — generating fake attacks")
    while True:
        attack = random.choice(SIMULATED_ATTACKS)
        await _raise_alert(
            source_ip=attack["source_ip"],
            alert_type=attack["type"],
            severity=attack["severity"],
            description=attack["description"],
        )
        await asyncio.sleep(interval + random.uniform(-3, 5))
