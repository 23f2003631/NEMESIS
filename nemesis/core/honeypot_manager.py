"""
NEMESIS Lite+ — Honeypot Manager
Controls honeypot containers (Cowrie SSH, Dionaea malware) via Docker SDK.
Emits: honeypot_deployed
"""

import json
from datetime import datetime, timezone

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.database.db_manager import create_honeypot_log, create_network_event


# ── Honeypot container definitions ───────────────────────────────────────────

HONEYPOT_CONFIGS = {
    "cowrie": {
        "image": "cowrie/cowrie:latest",
        "name": "nemesis-cowrie",
        "ports": {"2222/tcp": 2222},
        "description": "SSH/Telnet honeypot",
    },
    "dionaea": {
        "image": "dinotools/dionaea:latest",
        "name": "nemesis-dionaea",
        "ports": {"21/tcp": 21, "80/tcp": 8080, "443/tcp": 4443},
        "description": "Malware capture honeypot",
    },
}


# ── In-memory state (simulated container status) ────────────────────────────

_honeypot_status: dict[str, dict] = {
    "cowrie": {"running": False, "container_id": None, "started_at": None},
    "dionaea": {"running": False, "container_id": None, "started_at": None},
}


def _get_docker_client():
    """Try to get a Docker client, return None if unavailable."""
    try:
        import docker
        return docker.from_env()
    except Exception as e:
        logger.warning(f"HoneypotManager: Docker not available — {e}")
        return None


async def start_honeypot(name: str) -> dict:
    """Start a honeypot container."""
    if name not in HONEYPOT_CONFIGS:
        return {"error": f"Unknown honeypot: {name}"}

    config = HONEYPOT_CONFIGS[name]
    client = _get_docker_client()

    if client:
        try:
            # Check if container already exists
            try:
                container = client.containers.get(config["name"])
                if container.status == "running":
                    logger.info(f"HoneypotManager: {name} already running")
                    return {"status": "already_running", "name": name}
                container.start()
            except Exception:
                # Create new container
                container = client.containers.run(
                    config["image"],
                    name=config["name"],
                    ports=config["ports"],
                    detach=True,
                    restart_policy={"Name": "unless-stopped"},
                )

            _honeypot_status[name] = {
                "running": True,
                "container_id": container.short_id,
                "started_at": datetime.now(timezone.utc).isoformat(),
            }
        except Exception as e:
            logger.error(f"HoneypotManager: Failed to start {name} — {e}")
            # Fall through to simulation
            _simulate_start(name)
    else:
        # Simulation mode
        _simulate_start(name)

    logger.info(f"HoneypotManager: 🍯 {name} honeypot started — {config['description']}")

    create_network_event(
        event_type="honeypot_started",
        event_data=json.dumps({"honeypot": name}),
    )

    await event_bus.emit("honeypot_deployed", {
        "honeypot_name": name,
        "status": "started",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    return {"status": "started", "name": name, **_honeypot_status[name]}


def _simulate_start(name: str):
    """Simulate starting a honeypot when Docker isn't available."""
    import random
    _honeypot_status[name] = {
        "running": True,
        "container_id": f"sim_{random.randint(1000, 9999)}",
        "started_at": datetime.now(timezone.utc).isoformat(),
    }


async def stop_honeypot(name: str) -> dict:
    """Stop a honeypot container."""
    if name not in HONEYPOT_CONFIGS:
        return {"error": f"Unknown honeypot: {name}"}

    client = _get_docker_client()

    if client:
        try:
            container = client.containers.get(HONEYPOT_CONFIGS[name]["name"])
            container.stop(timeout=10)
        except Exception as e:
            logger.warning(f"HoneypotManager: Docker stop failed — {e}")

    _honeypot_status[name] = {
        "running": False,
        "container_id": None,
        "started_at": None,
    }

    logger.info(f"HoneypotManager: 🛑 {name} honeypot stopped")
    return {"status": "stopped", "name": name}


def get_honeypot_status() -> dict:
    """Return status of all honeypots."""
    return {
        name: {
            **status,
            "config": HONEYPOT_CONFIGS[name],
        }
        for name, status in _honeypot_status.items()
    }


async def log_honeypot_interaction(honeypot_type: str, source_ip: str,
                                    interaction: str) -> dict:
    """Record a honeypot interaction and persist to DB."""
    log = create_honeypot_log(
        honeypot_type=honeypot_type,
        source_ip=source_ip,
        interaction=interaction,
    )
    logger.info(
        f"HoneypotManager: 📝 {honeypot_type} interaction from {source_ip}"
    )
    return log


async def handle_attack_detected(data: dict):
    """
    Event handler: attack_detected → auto-deploy honeypots if enabled.
    """
    from nemesis.config import HONEYPOT_AUTO_DEPLOY

    if not HONEYPOT_AUTO_DEPLOY:
        return

    severity = data.get("severity", "low")
    source_ip = data.get("source_ip", "unknown")

    if severity in ("high", "critical"):
        # Start both honeypots to maximize capture
        for hp_name in HONEYPOT_CONFIGS:
            if not _honeypot_status[hp_name]["running"]:
                await start_honeypot(hp_name)

        # Simulate interaction log
        await log_honeypot_interaction(
            honeypot_type="cowrie",
            source_ip=source_ip,
            interaction=f"Attacker {source_ip} redirected to honeypot after {data.get('alert_type', 'attack')}",
        )
