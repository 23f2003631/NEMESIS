"""
NEMESIS Lite+ — Test Honeypot Manager
"""

import asyncio
import pytest
from nemesis.database.db_manager import init_db, get_honeypot_logs
from nemesis.core.honeypot_manager import (
    start_honeypot, stop_honeypot, get_honeypot_status,
    log_honeypot_interaction
)


@pytest.fixture(autouse=True)
def setup():
    init_db()
    yield


def test_start_honeypot():
    """Test starting a honeypot in simulation mode."""
    loop = asyncio.get_event_loop()
    result = loop.run_until_complete(start_honeypot("cowrie"))
    assert result["status"] in ("started", "already_running")
    assert result["name"] == "cowrie"


def test_stop_honeypot():
    """Test stopping a honeypot."""
    loop = asyncio.get_event_loop()
    loop.run_until_complete(start_honeypot("cowrie"))
    result = loop.run_until_complete(stop_honeypot("cowrie"))
    assert result["status"] == "stopped"


def test_honeypot_status():
    """Test getting honeypot status."""
    status = get_honeypot_status()
    assert "cowrie" in status
    assert "dionaea" in status


def test_log_interaction():
    """Test logging a honeypot interaction."""
    loop = asyncio.get_event_loop()
    log = loop.run_until_complete(
        log_honeypot_interaction("cowrie", "10.0.0.55", "SSH login: root:password")
    )
    assert log["honeypot_type"] == "cowrie"
    assert log["source_ip"] == "10.0.0.55"

    # Verify persistence
    logs = get_honeypot_logs()
    assert len(logs) >= 1


def test_unknown_honeypot():
    """Test handling of unknown honeypot name."""
    loop = asyncio.get_event_loop()
    result = loop.run_until_complete(start_honeypot("unknown"))
    assert "error" in result
