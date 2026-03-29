"""
NEMESIS Lite+ — Attack Simulation
Generates fake attack events for demo mode.
"""

import asyncio
import random
import json
from datetime import datetime, timezone

from loguru import logger

from nemesis.core.attack_detector import simulate_attacks
from nemesis.core.honeypot_manager import log_honeypot_interaction
from nemesis.database.db_manager import create_honeypot_log


SIMULATED_HONEYPOT_INTERACTIONS = [
    {
        "honeypot": "cowrie",
        "source_ip": "192.168.1.200",
        "interaction": "SSH login attempt — root:admin123",
    },
    {
        "honeypot": "cowrie",
        "source_ip": "10.0.0.55",
        "interaction": "SSH login attempt — admin:password",
    },
    {
        "honeypot": "cowrie",
        "source_ip": "192.168.1.200",
        "interaction": "Command executed: cat /etc/passwd",
    },
    {
        "honeypot": "cowrie",
        "source_ip": "172.16.0.99",
        "interaction": "File upload attempt: backdoor.sh",
    },
    {
        "honeypot": "dionaea",
        "source_ip": "10.0.0.55",
        "interaction": "SMB exploit attempt — EternalBlue variant",
    },
    {
        "honeypot": "dionaea",
        "source_ip": "192.168.1.200",
        "interaction": "HTTP POST with suspicious payload to /admin",
    },
    {
        "honeypot": "dionaea",
        "source_ip": "172.16.0.99",
        "interaction": "FTP anonymous login + malware upload: trojan.exe",
    },
]


async def run_attack_simulation(interval: float = 15.0):
    """
    Run attack + honeypot interaction simulation.
    Runs two concurrent loops: attacks and honeypot interactions.
    """
    logger.info("AttackSimulation: Starting attack + honeypot simulation")

    async def honeypot_sim():
        """Simulate honeypot interactions."""
        await asyncio.sleep(20)  # Wait for some attacks to trigger first
        while True:
            interaction = random.choice(SIMULATED_HONEYPOT_INTERACTIONS)
            await log_honeypot_interaction(
                honeypot_type=interaction["honeypot"],
                source_ip=interaction["source_ip"],
                interaction=interaction["interaction"],
            )
            await asyncio.sleep(random.uniform(8, 20))

    # Run both simulations concurrently
    await asyncio.gather(
        simulate_attacks(interval=interval),
        honeypot_sim(),
    )
