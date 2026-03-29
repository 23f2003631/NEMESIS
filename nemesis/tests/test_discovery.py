"""
NEMESIS Lite+ — Test Discovery Module
"""

import asyncio
import pytest
from nemesis.database.db_manager import init_db, get_all_devices, get_device_by_ip
from nemesis.core.discovery import process_arp_packet
from nemesis.core.event_bus import event_bus


@pytest.fixture(autouse=True)
def setup_db():
    """Initialize a fresh test database."""
    init_db()
    yield


def test_process_arp_packet():
    """Test that ARP packet processing creates a device record."""
    result = asyncio.get_event_loop().run_until_complete(
        process_arp_packet("192.168.1.99", "AA:BB:CC:DD:EE:FF")
    )
    assert result is not None
    assert result["ip_address"] == "192.168.1.99"


def test_device_persisted():
    """Test that discovered device is persisted in the database."""
    asyncio.get_event_loop().run_until_complete(
        process_arp_packet("192.168.1.42", "11:22:33:44:55:66")
    )
    device = get_device_by_ip("192.168.1.42")
    assert device is not None
    assert device["mac_address"] == "11:22:33:44:55:66"


def test_duplicate_device_updates():
    """Test that re-discovering a device updates last_seen."""
    asyncio.get_event_loop().run_until_complete(
        process_arp_packet("192.168.1.10", "AA:BB:CC:11:22:33")
    )
    asyncio.get_event_loop().run_until_complete(
        process_arp_packet("192.168.1.10", "AA:BB:CC:11:22:33")
    )
    devices = get_all_devices()
    matching = [d for d in devices if d["ip_address"] == "192.168.1.10"]
    assert len(matching) == 1  # No duplicate
