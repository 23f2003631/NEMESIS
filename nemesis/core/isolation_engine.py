"""
NEMESIS Lite+ — Isolation Engine
Blocks malicious devices using iptables rules.
Emits: device_isolated
"""

import json
import subprocess
from datetime import datetime, timezone

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.database.db_manager import create_network_event


# ── Isolation policies ───────────────────────────────────────────────────────

ISOLATION_POLICIES = {
    "block_wan": {
        "description": "Block internet access only",
        "chain": "FORWARD",
        "args": ["-o", "eth0"],  # Assuming eth0 is WAN
    },
    "block_lan": {
        "description": "Block local network access",
        "chain": "FORWARD",
        "args": [],
    },
    "full_quarantine": {
        "description": "Complete network isolation",
        "chain": "FORWARD",
        "args": [],
    },
}


# ── In-memory tracking of active rules ───────────────────────────────────────

_active_isolations: dict[str, dict] = {}


def _run_iptables(args: list[str], simulate: bool = True) -> bool:
    """
    Execute an iptables command.
    In simulation mode, just logs the command without executing.
    """
    cmd = ["iptables"] + args
    cmd_str = " ".join(cmd)

    if simulate:
        logger.info(f"Isolation: 🔧 [SIMULATED] {cmd_str}")
        return True

    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            logger.info(f"Isolation: ✅ {cmd_str}")
            return True
        else:
            logger.error(f"Isolation: ❌ {cmd_str} — {result.stderr}")
            return False
    except Exception as e:
        logger.error(f"Isolation: ❌ Failed to run iptables — {e}")
        return False


async def isolate_device(ip: str, policy: str = "full_quarantine") -> dict:
    """
    Isolate a device by applying iptables rules.
    
    Args:
        ip: Device IP address to isolate
        policy: One of block_wan, block_lan, full_quarantine
    """
    if ip in _active_isolations:
        return {
            "status": "already_isolated",
            "ip": ip,
            "policy": _active_isolations[ip]["policy"],
        }

    if policy not in ISOLATION_POLICIES:
        policy = "full_quarantine"

    pol = ISOLATION_POLICIES[policy]

    # Apply DROP rules
    rules_applied = []

    # Block outbound
    args_out = ["-A", pol["chain"], "-s", ip] + pol["args"] + ["-j", "DROP"]
    _run_iptables(args_out)
    rules_applied.append(f"DROP outbound from {ip}")

    # Block inbound (for full quarantine)
    if policy == "full_quarantine":
        args_in = ["-A", pol["chain"], "-d", ip, "-j", "DROP"]
        _run_iptables(args_in)
        rules_applied.append(f"DROP inbound to {ip}")

    _active_isolations[ip] = {
        "policy": policy,
        "rules": rules_applied,
        "isolated_at": datetime.now(timezone.utc).isoformat(),
    }

    create_network_event(
        event_type="device_isolated",
        event_data=json.dumps({"ip": ip, "policy": policy}),
        source_ip=ip,
    )

    logger.warning(f"Isolation: 🔒 Device {ip} isolated — policy: {policy}")

    await event_bus.emit("device_isolated", {
        "ip": ip,
        "policy": policy,
        "rules": rules_applied,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    return {"status": "isolated", "ip": ip, "policy": policy, "rules": rules_applied}


async def release_device(ip: str) -> dict:
    """Remove isolation rules for a device."""
    if ip not in _active_isolations:
        return {"status": "not_isolated", "ip": ip}

    isolation = _active_isolations[ip]
    policy = isolation["policy"]
    pol = ISOLATION_POLICIES[policy]

    # Remove DROP rules
    args_out = ["-D", pol["chain"], "-s", ip] + pol["args"] + ["-j", "DROP"]
    _run_iptables(args_out)

    if policy == "full_quarantine":
        args_in = ["-D", pol["chain"], "-d", ip, "-j", "DROP"]
        _run_iptables(args_in)

    del _active_isolations[ip]

    create_network_event(
        event_type="device_released",
        event_data=json.dumps({"ip": ip}),
        source_ip=ip,
    )

    logger.info(f"Isolation: 🔓 Device {ip} released from isolation")

    return {"status": "released", "ip": ip}


def get_isolated_devices() -> dict:
    """Return all currently isolated devices."""
    return dict(_active_isolations)


async def handle_attack_for_isolation(data: dict):
    """
    Event handler: attack_detected → auto-isolate if severity is critical.
    """
    from nemesis.config import RISK_THRESHOLD

    severity = data.get("severity", "low")
    source_ip = data.get("source_ip", "")

    if severity == "critical" and source_ip:
        await isolate_device(source_ip, policy="full_quarantine")
