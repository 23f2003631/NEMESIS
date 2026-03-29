"""
NEMESIS Lite+ — Test Attack Detection
"""

import asyncio
import pytest
from nemesis.database.db_manager import init_db, get_all_alerts
from nemesis.core.attack_detector import (
    detect_syn_burst, detect_port_scan, detect_ssh_brute_force,
    reset_counters, SYN_BURST_THRESHOLD, PORT_SCAN_THRESHOLD, SSH_BRUTE_THRESHOLD
)
import time


@pytest.fixture(autouse=True)
def setup():
    init_db()
    reset_counters()
    yield


def test_syn_burst_detection():
    """Test that SYN burst is detected after threshold."""
    loop = asyncio.get_event_loop()
    now = time.time()
    detected = False
    for i in range(SYN_BURST_THRESHOLD + 1):
        result = loop.run_until_complete(detect_syn_burst("10.0.0.1", now + i * 0.01))
        if result:
            detected = True
            break
    assert detected, "SYN burst should have been detected"


def test_port_scan_detection():
    """Test that port scan is detected after threshold."""
    loop = asyncio.get_event_loop()
    detected = False
    for port in range(PORT_SCAN_THRESHOLD + 1):
        result = loop.run_until_complete(detect_port_scan("10.0.0.2", port))
        if result:
            detected = True
            break
    assert detected, "Port scan should have been detected"


def test_ssh_brute_force_detection():
    """Test that SSH brute force is detected after threshold."""
    loop = asyncio.get_event_loop()
    detected = False
    for _ in range(SSH_BRUTE_THRESHOLD + 1):
        result = loop.run_until_complete(detect_ssh_brute_force("10.0.0.3"))
        if result:
            detected = True
            break
    assert detected, "SSH brute force should have been detected"


def test_alert_created_on_detection():
    """Test that alerts are persisted in the database."""
    loop = asyncio.get_event_loop()
    now = time.time()
    for i in range(SYN_BURST_THRESHOLD + 1):
        loop.run_until_complete(detect_syn_burst("10.0.0.4", now + i * 0.01))
    alerts = get_all_alerts()
    syn_alerts = [a for a in alerts if a["alert_type"] == "syn_flood"]
    assert len(syn_alerts) >= 1
